import { InterviewSession, InterviewSessionStatus } from '../../database/models/InterviewSession';
import { InterviewTurn, CorrectionPayload } from '../../database/models/InterviewTurn';
import { InterviewReport } from '../../database/models/InterviewReport';

/**
 * Persistence for interview sessions, turns, and reports.
 */
export class InterviewRepository {
  async createSession(data: {
    userId: number;
    jobTitle: string;
    experienceLevel: string;
    language: string;
    modelName?: string | null;
  }): Promise<InterviewSession> {
    return InterviewSession.create({
      userId: data.userId,
      jobTitle: data.jobTitle,
      experienceLevel: data.experienceLevel,
      language: data.language,
      modelName: data.modelName ?? null,
      status: 'active',
      startedAt: new Date(),
    });
  }

  async findSessionById(id: number): Promise<InterviewSession | null> {
    return InterviewSession.findByPk(id);
  }

  async findSessionForUser(id: number, userId: number): Promise<InterviewSession | null> {
    return InterviewSession.findOne({ where: { id, userId } });
  }

  async listSessionsForUser(userId: number): Promise<InterviewSession[]> {
    return InterviewSession.findAll({
      where: { userId },
      order: [['startedAt', 'DESC']],
      limit: 50,
    });
  }

  async updateSessionStatus(
    id: number,
    status: InterviewSessionStatus,
    endedAt?: Date,
  ): Promise<void> {
    await InterviewSession.update(
      { status, ...(endedAt ? { endedAt } : {}) },
      { where: { id } },
    );
  }

  async listTurns(sessionId: number): Promise<InterviewTurn[]> {
    return InterviewTurn.findAll({
      where: { sessionId },
      order: [['turnIndex', 'ASC']],
    });
  }

  async nextTurnIndex(sessionId: number): Promise<number> {
    const last = await InterviewTurn.findOne({
      where: { sessionId },
      order: [['turnIndex', 'DESC']],
    });
    return last ? last.turnIndex + 1 : 0;
  }

  async createTurn(data: {
    sessionId: number;
    turnIndex: number;
    role: 'ai' | 'user';
    text: string;
    audioUrl?: string | null;
    correctionJson?: CorrectionPayload | null;
    metaJson?: Record<string, unknown> | null;
  }): Promise<InterviewTurn> {
    return InterviewTurn.create({
      sessionId: data.sessionId,
      turnIndex: data.turnIndex,
      role: data.role,
      text: data.text,
      audioUrl: data.audioUrl ?? null,
      correctionJson: data.correctionJson ?? null,
      metaJson: data.metaJson ?? null,
    });
  }

  async findReportBySession(sessionId: number): Promise<InterviewReport | null> {
    return InterviewReport.findOne({ where: { sessionId } });
  }

  async createReport(data: {
    sessionId: number;
    userId: number;
    overallScore: number;
    communication: number;
    grammar: number;
    pronunciation: number;
    articulation: number;
    confidence: number;
    fluency: number;
    technicalKnowledge: number;
    strengthsJson: string[];
    weaknessesJson: string[];
    suggestedPracticeJson: string[];
    rawAnalysisJson?: Record<string, unknown> | null;
  }): Promise<InterviewReport> {
    return InterviewReport.create({
      sessionId: data.sessionId,
      userId: data.userId,
      overallScore: data.overallScore,
      communication: data.communication,
      grammar: data.grammar,
      pronunciation: data.pronunciation,
      articulation: data.articulation,
      confidence: data.confidence,
      fluency: data.fluency,
      technicalKnowledge: data.technicalKnowledge,
      strengthsJson: data.strengthsJson,
      weaknessesJson: data.weaknessesJson,
      suggestedPracticeJson: data.suggestedPracticeJson,
      rawAnalysisJson: data.rawAnalysisJson ?? null,
    });
  }
}

export const interviewRepository = new InterviewRepository();
