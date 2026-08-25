import { ArticulationCategory } from '../../database/models/ArticulationCategory';
import { ArticulationItem } from '../../database/models/ArticulationItem';
import { ArticulationSession } from '../../database/models/ArticulationSession';
import {
  ArticulationAttempt,
  ArticulationFeedbackPayload,
} from '../../database/models/ArticulationAttempt';

export class ArticulationRepository {
  async listCategories(): Promise<ArticulationCategory[]> {
    return ArticulationCategory.findAll({ order: [['sortOrder', 'ASC']] });
  }

  async findCategoryById(id: number): Promise<ArticulationCategory | null> {
    return ArticulationCategory.findByPk(id);
  }

  async listItems(categoryId: number): Promise<ArticulationItem[]> {
    return ArticulationItem.findAll({
      where: { categoryId },
      order: [['sortOrder', 'ASC']],
    });
  }

  async findItemById(id: number): Promise<ArticulationItem | null> {
    return ArticulationItem.findByPk(id);
  }

  async createSession(data: {
    userId: number;
    categoryId: number;
  }): Promise<ArticulationSession> {
    return ArticulationSession.create({
      userId: data.userId,
      categoryId: data.categoryId,
      status: 'active',
      currentItemIndex: 0,
      startedAt: new Date(),
    });
  }

  async findSessionById(id: number): Promise<ArticulationSession | null> {
    return ArticulationSession.findByPk(id);
  }

  async updateSession(
    id: number,
    data: Partial<{
      status: ArticulationSession['status'];
      currentItemIndex: number;
      endedAt: Date | null;
    }>,
  ): Promise<void> {
    await ArticulationSession.update(data, { where: { id } });
  }

  async createAttempt(data: {
    sessionId: number;
    itemId: number;
    userTranscript: string;
    score: number;
    passed: boolean;
    feedbackJson: ArticulationFeedbackPayload;
    audioUrl?: string | null;
    modelAudioUrl?: string | null;
  }): Promise<ArticulationAttempt> {
    return ArticulationAttempt.create({
      sessionId: data.sessionId,
      itemId: data.itemId,
      userTranscript: data.userTranscript,
      score: data.score,
      passed: data.passed,
      feedbackJson: data.feedbackJson,
      audioUrl: data.audioUrl ?? null,
      modelAudioUrl: data.modelAudioUrl ?? null,
    });
  }

  async listAttempts(sessionId: number): Promise<ArticulationAttempt[]> {
    return ArticulationAttempt.findAll({
      where: { sessionId },
      order: [['createdAt', 'ASC']],
    });
  }
}

export const articulationRepository = new ArticulationRepository();
