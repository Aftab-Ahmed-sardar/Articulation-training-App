import { aiProviders } from '../../ai/adapters';
import { ArticulationCoachOrchestrator } from '../../ai/orchestrators/articulationCoach';
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors/AppError';
import { ArticulationItem } from '../../database/models/ArticulationItem';
import { ArticulationSession } from '../../database/models/ArticulationSession';
import {
  articulationRepository,
  ArticulationRepository,
} from './articulation.repository';
import { AttemptDto, StartSessionDto } from './articulation.dto';

export class ArticulationService {
  private readonly coach: ArticulationCoachOrchestrator;

  constructor(private readonly repo: ArticulationRepository = articulationRepository) {
    this.coach = new ArticulationCoachOrchestrator(aiProviders.llm);
  }

  async listCategories() {
    const categories = await this.repo.listCategories();
    return Promise.all(
      categories.map(async (c) => {
        const items = await this.repo.listItems(c.id);
        return {
          id: c.id,
          slug: c.slug,
          title: c.title,
          type: c.type,
          description: c.description,
          itemCount: items.length,
          sortOrder: c.sortOrder,
        };
      }),
    );
  }

  async listItems(categoryId: number) {
    const category = await this.repo.findCategoryById(categoryId);
    if (!category) throw new NotFoundError('Category not found');
    const items = await this.repo.listItems(categoryId);
    return {
      category: this.mapCategory(category),
      items: items.map(this.mapItem),
    };
  }

  async startSession(userId: number, dto: StartSessionDto) {
    const category = await this.repo.findCategoryById(dto.categoryId);
    if (!category) throw new NotFoundError('Category not found');

    const items = await this.repo.listItems(dto.categoryId);
    if (!items.length) throw new ValidationError('Category has no practice items');

    const session = await this.repo.createSession({
      userId,
      categoryId: dto.categoryId,
    });

    const current = items[0];
    const modelPrompt = this.coach.buildModelPrompt(current);
    const modelAudioUrl = await this.safeSynthesize(modelPrompt);

    return {
      session: this.mapSession(session),
      category: this.mapCategory(category),
      items: items.map(this.mapItem),
      currentItem: this.mapItem(current),
      currentIndex: 0,
      totalItems: items.length,
      modelPrompt,
      modelAudioUrl,
      statusMessage: `Listen, then repeat: ${current.text}`,
    };
  }

  async getSession(sessionId: number, userId: number) {
    const session = await this.requireOwnedSession(sessionId, userId);
    const category = await this.repo.findCategoryById(session.categoryId);
    if (!category) throw new NotFoundError('Category not found');

    const items = await this.repo.listItems(session.categoryId);
    const attempts = await this.repo.listAttempts(sessionId);
    const current =
      session.status === 'completed'
        ? items[items.length - 1]
        : items[session.currentItemIndex];

    let modelPrompt: string | null = null;
    let modelAudioUrl: string | null = null;
    if (current && session.status === 'active') {
      modelPrompt = this.coach.buildModelPrompt(current);
      modelAudioUrl = await this.safeSynthesize(modelPrompt);
    }

    return {
      session: this.mapSession(session),
      category: this.mapCategory(category),
      items: items.map(this.mapItem),
      currentItem: current ? this.mapItem(current) : null,
      currentIndex: session.currentItemIndex,
      totalItems: items.length,
      attempts: attempts.map(this.mapAttempt),
      modelPrompt,
      modelAudioUrl,
      completed: session.status === 'completed',
    };
  }

  /**
   * User repeats the current target. If passed → advance; else stay and retry.
   */
  async submitAttempt(sessionId: number, userId: number, dto: AttemptDto) {
    const session = await this.requireOwnedSession(sessionId, userId);
    if (session.status !== 'active') {
      throw new ValidationError('Practice session is not active');
    }

    const category = await this.repo.findCategoryById(session.categoryId);
    if (!category) throw new NotFoundError('Category not found');

    const items = await this.repo.listItems(session.categoryId);
    const current = items[session.currentItemIndex];
    if (!current) throw new ValidationError('No current practice item');

    const feedback = await this.coach.evaluate({
      item: current,
      categoryTitle: category.title,
      userTranscript: dto.text,
    });

    const coachAudioUrl = await this.safeSynthesize(feedback.spokenReply);
    const attempt = await this.repo.createAttempt({
      sessionId,
      itemId: current.id,
      userTranscript: dto.text.trim(),
      score: feedback.score,
      passed: feedback.passed,
      feedbackJson: feedback,
      audioUrl: dto.audioUrl ?? null,
      modelAudioUrl: coachAudioUrl,
    });

    let advanced = false;
    let completed = false;
    let nextItem: ArticulationItem | null = current;
    let nextIndex = session.currentItemIndex;

    if (feedback.passed) {
      const upcoming = session.currentItemIndex + 1;
      if (upcoming >= items.length) {
        await this.repo.updateSession(sessionId, {
          status: 'completed',
          endedAt: new Date(),
          currentItemIndex: session.currentItemIndex,
        });
        completed = true;
        nextItem = null;
      } else {
        await this.repo.updateSession(sessionId, { currentItemIndex: upcoming });
        nextIndex = upcoming;
        nextItem = items[upcoming];
        advanced = true;
      }
    }

    let modelPrompt: string | null = null;
    let modelAudioUrl: string | null = null;
    if (nextItem && !completed) {
      modelPrompt = this.coach.buildModelPrompt(nextItem);
      modelAudioUrl = await this.safeSynthesize(modelPrompt);
    }

    return {
      attempt: this.mapAttempt(attempt),
      feedback,
      coachAudioUrl,
      advanced,
      completed,
      currentItem: nextItem ? this.mapItem(nextItem) : null,
      currentIndex: nextIndex,
      totalItems: items.length,
      modelPrompt,
      modelAudioUrl,
      shouldRetry: !feedback.passed,
    };
  }

  async endSession(sessionId: number, userId: number) {
    const session = await this.requireOwnedSession(sessionId, userId);
    if (session.status === 'active') {
      await this.repo.updateSession(sessionId, {
        status: 'completed',
        endedAt: new Date(),
      });
    }
    return this.getSession(sessionId, userId);
  }

  async replayModelAudio(sessionId: number, userId: number) {
    const detail = await this.getSession(sessionId, userId);
    if (!detail.currentItem) {
      throw new ValidationError('No current item to play');
    }
    return {
      modelPrompt: detail.modelPrompt,
      modelAudioUrl: detail.modelAudioUrl,
      currentItem: detail.currentItem,
    };
  }

  async submitAudioAttempt(
    sessionId: number,
    userId: number,
    absolutePath: string,
    publicAudioUrl: string,
  ) {
    const transcript = await this.transcribeAudioFile(absolutePath);
    return this.submitAttempt(sessionId, userId, {
      text: transcript,
      audioUrl: publicAudioUrl,
    });
  }

  async transcribeAudioFile(absolutePath: string): Promise<string> {
    const sttAvailable = await aiProviders.stt.isAvailable();
    if (!sttAvailable) {
      throw new ValidationError(
        'Speech-to-text is unavailable. Type your repetition or install Whisper (WHISPER_BIN).',
      );
    }
    const result = await aiProviders.stt.transcribe(absolutePath);
    return result.text;
  }

  private async requireOwnedSession(
    sessionId: number,
    userId: number,
  ): Promise<ArticulationSession> {
    const session = await this.repo.findSessionById(sessionId);
    if (!session) throw new NotFoundError('Practice session not found');
    if (session.userId !== userId) throw new ForbiddenError('Not your practice session');
    return session;
  }

  private async safeSynthesize(text: string): Promise<string | null> {
    try {
      const available = await aiProviders.tts.isAvailable();
      if (!available) return null;
      const result = await aiProviders.tts.synthesize(text);
      return result.url;
    } catch (err) {
      console.warn('[ArticulationService] TTS failed:', err);
      return null;
    }
  }

  private mapCategory(c: {
    id: number;
    slug: string;
    title: string;
    type: string;
    description: string | null;
    sortOrder: number;
  }) {
    return {
      id: c.id,
      slug: c.slug,
      title: c.title,
      type: c.type,
      description: c.description,
      sortOrder: c.sortOrder,
    };
  }

  private mapItem = (item: ArticulationItem) => ({
    id: item.id,
    categoryId: item.categoryId,
    text: item.text,
    ipa: item.ipa,
    tipMouthPosition: item.tipMouthPosition,
    tipNotes: item.tipNotes,
    exampleSentence: item.exampleSentence,
    difficulty: item.difficulty,
  });

  private mapSession = (session: ArticulationSession) => ({
    id: session.id,
    categoryId: session.categoryId,
    status: session.status,
    currentItemIndex: session.currentItemIndex,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
  });

  private mapAttempt = (attempt: {
    id: number;
    sessionId: number;
    itemId: number;
    userTranscript: string;
    score: number;
    passed: boolean;
    feedbackJson: unknown;
    audioUrl: string | null;
    modelAudioUrl: string | null;
    createdAt: Date;
  }) => ({
    id: attempt.id,
    sessionId: attempt.sessionId,
    itemId: attempt.itemId,
    userTranscript: attempt.userTranscript,
    score: attempt.score,
    passed: attempt.passed,
    feedback: attempt.feedbackJson,
    audioUrl: attempt.audioUrl,
    modelAudioUrl: attempt.modelAudioUrl,
    createdAt: attempt.createdAt,
  });
}

export const articulationService = new ArticulationService();
