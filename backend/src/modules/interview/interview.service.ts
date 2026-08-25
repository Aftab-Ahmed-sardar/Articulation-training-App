import path from 'path';
import { env } from '../../config/env';
import { aiProviders } from '../../ai/adapters';
import {
  InterviewCoachOrchestrator,
  toCorrectionPayload,
  CoachTurnResult,
} from '../../ai/orchestrators/interviewCoach';
import { NotFoundError, ValidationError, ForbiddenError } from '../../shared/errors/AppError';
import { interviewRepository, InterviewRepository } from './interview.repository';
import { CreateInterviewDto } from './interview.dto';
import { InterviewSession } from '../../database/models/InterviewSession';
import { InterviewTurn } from '../../database/models/InterviewTurn';
import { InterviewReport } from '../../database/models/InterviewReport';

export interface TurnPayload {
  id: number;
  turnIndex: number;
  role: 'ai' | 'user';
  text: string;
  audioUrl: string | null;
  correction: InterviewTurn['correctionJson'];
  meta: InterviewTurn['metaJson'];
  createdAt: Date;
}

export interface SessionDetail {
  session: {
    id: number;
    jobTitle: string;
    experienceLevel: string;
    language: string;
    status: string;
    startedAt: Date;
    endedAt: Date | null;
  };
  turns: TurnPayload[];
  report: InterviewReport | null;
}

/**
 * Interview business rules: create session, opening turn, process answers, end + report.
 */
export class InterviewService {
  private readonly coach: InterviewCoachOrchestrator;

  constructor(private readonly repo: InterviewRepository = interviewRepository) {
    this.coach = new InterviewCoachOrchestrator(aiProviders.llm);
  }

  async createSession(userId: number, dto: CreateInterviewDto): Promise<SessionDetail> {
    const session = await this.repo.createSession({
      userId,
      jobTitle: dto.jobTitle,
      experienceLevel: dto.experienceLevel,
      language: dto.language,
      modelName: env.OLLAMA_MODEL,
    });

    const opening = await this.coach.generateOpening({
      jobTitle: session.jobTitle,
      experienceLevel: session.experienceLevel,
      language: session.language,
    });

    const audioUrl = await this.safeSynthesize(opening.spokenReply);
    await this.repo.createTurn({
      sessionId: session.id,
      turnIndex: 0,
      role: 'ai',
      text: opening.spokenReply,
      audioUrl,
      correctionJson: null,
      metaJson: {
        nextQuestion: opening.nextQuestion,
        acknowledgement: opening.acknowledgement,
        shouldEnd: opening.shouldEnd,
        technicalSignals: opening.technicalSignals,
      },
    });

    return this.getSessionDetail(session.id, userId);
  }

  async getSessionDetail(sessionId: number, userId: number): Promise<SessionDetail> {
    const session = await this.requireOwnedSession(sessionId, userId);
    const turns = await this.repo.listTurns(sessionId);
    const report = await this.repo.findReportBySession(sessionId);
    return {
      session: this.mapSession(session),
      turns: turns.map(this.mapTurn),
      report,
    };
  }

  async listSessions(userId: number) {
    const sessions = await this.repo.listSessionsForUser(userId);
    return sessions.map((s) => this.mapSession(s));
  }

  /**
   * Process a candidate answer (from STT text or typed text).
   * Returns the new user turn + AI reply turn.
   */
  async processAnswer(
    sessionId: number,
    userId: number,
    answerText: string,
    userAudioUrl?: string | null,
  ): Promise<{ userTurn: TurnPayload; aiTurn: TurnPayload; shouldEnd: boolean }> {
    const session = await this.requireOwnedSession(sessionId, userId);
    if (session.status !== 'active') {
      throw new ValidationError('Interview session is not active');
    }

    const text = answerText.trim();
    if (!text) {
      throw new ValidationError('Answer text is empty');
    }

    const historyTurns = await this.repo.listTurns(sessionId);
    const history = historyTurns.map((t) => ({ role: t.role, text: t.text }));

    const userIndex = await this.repo.nextTurnIndex(sessionId);
    const userTurn = await this.repo.createTurn({
      sessionId,
      turnIndex: userIndex,
      role: 'user',
      text,
      audioUrl: userAudioUrl ?? null,
    });

    const coachReply: CoachTurnResult = await this.coach.generateReply(
      {
        jobTitle: session.jobTitle,
        experienceLevel: session.experienceLevel,
        language: session.language,
      },
      history,
      text,
    );

    const aiAudioUrl = await this.safeSynthesize(coachReply.spokenReply);
    const aiTurn = await this.repo.createTurn({
      sessionId,
      turnIndex: userIndex + 1,
      role: 'ai',
      text: coachReply.spokenReply,
      audioUrl: aiAudioUrl,
      correctionJson: toCorrectionPayload(coachReply.correction),
      metaJson: {
        nextQuestion: coachReply.nextQuestion,
        acknowledgement: coachReply.acknowledgement,
        shouldEnd: coachReply.shouldEnd,
        technicalSignals: coachReply.technicalSignals,
      },
    });

    if (coachReply.shouldEnd) {
      await this.endSession(sessionId, userId);
    }

    return {
      userTurn: this.mapTurn(userTurn),
      aiTurn: this.mapTurn(aiTurn),
      shouldEnd: coachReply.shouldEnd,
    };
  }

  async endSession(sessionId: number, userId: number): Promise<SessionDetail> {
    const session = await this.requireOwnedSession(sessionId, userId);
    if (session.status === 'active') {
      await this.repo.updateSessionStatus(sessionId, 'completed', new Date());
    }

    const existing = await this.repo.findReportBySession(sessionId);
    if (!existing) {
      await this.generateAndStoreReport(session);
    }

    return this.getSessionDetail(sessionId, userId);
  }

  async transcribeAudioFile(absolutePath: string): Promise<string> {
    const sttAvailable = await aiProviders.stt.isAvailable();
    if (!sttAvailable) {
      throw new ValidationError(
        'Speech-to-text is unavailable. Type your answer or install Whisper (WHISPER_BIN).',
      );
    }
    const result = await aiProviders.stt.transcribe(absolutePath, env.WHISPER_LANGUAGE);
    return result.text;
  }

  private async generateAndStoreReport(session: InterviewSession): Promise<InterviewReport> {
    const turns = await this.repo.listTurns(session.id);
    const history = turns.map((t) => ({ role: t.role, text: t.text }));
    const analysis = await this.coach.generateReport(
      {
        jobTitle: session.jobTitle,
        experienceLevel: session.experienceLevel,
        language: session.language,
      },
      history,
    );

    return this.repo.createReport({
      sessionId: session.id,
      userId: session.userId,
      overallScore: analysis.overallScore,
      communication: analysis.communication,
      grammar: analysis.grammar,
      pronunciation: analysis.pronunciation,
      articulation: analysis.articulation,
      confidence: analysis.confidence,
      fluency: analysis.fluency,
      technicalKnowledge: analysis.technicalKnowledge,
      strengthsJson: analysis.strengths,
      weaknessesJson: analysis.weaknesses,
      suggestedPracticeJson: analysis.suggestedPractice,
      rawAnalysisJson: analysis as unknown as Record<string, unknown>,
    });
  }

  private async safeSynthesize(text: string): Promise<string | null> {
    try {
      const available = await aiProviders.tts.isAvailable();
      if (!available) return null;
      const result = await aiProviders.tts.synthesize(text);
      return result.url;
    } catch (err) {
      console.warn('[InterviewService] TTS failed:', err);
      return null;
    }
  }

  private async requireOwnedSession(sessionId: number, userId: number): Promise<InterviewSession> {
    const session = await this.repo.findSessionById(sessionId);
    if (!session) throw new NotFoundError('Interview session not found');
    if (session.userId !== userId) throw new ForbiddenError('Not your interview session');
    return session;
  }

  private mapSession(session: InterviewSession) {
    return {
      id: session.id,
      jobTitle: session.jobTitle,
      experienceLevel: session.experienceLevel,
      language: session.language,
      status: session.status,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
    };
  }

  private mapTurn = (turn: InterviewTurn): TurnPayload => ({
    id: turn.id,
    turnIndex: turn.turnIndex,
    role: turn.role,
    text: turn.text,
    audioUrl: turn.audioUrl,
    correction: turn.correctionJson,
    meta: turn.metaJson,
    createdAt: turn.createdAt,
  });

  /** Resolve uploaded relative media path for STT. */
  resolveUploadPath(filename: string): string {
    return path.join(env.uploadPath, filename);
  }
}

export const interviewService = new InterviewService();
