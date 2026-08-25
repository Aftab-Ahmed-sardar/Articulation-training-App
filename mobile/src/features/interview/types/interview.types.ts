export interface Correction {
  needed: boolean;
  original?: string;
  natural?: string;
  explanation?: string;
}

export interface InterviewTurn {
  id: number;
  turnIndex: number;
  role: 'ai' | 'user';
  text: string;
  audioUrl: string | null;
  correction: Correction | null;
  meta: Record<string, unknown> | null;
  createdAt: string;
}

export interface InterviewSession {
  id: number;
  jobTitle: string;
  experienceLevel: string;
  language: string;
  status: 'active' | 'completed' | 'aborted' | string;
  startedAt: string;
  endedAt: string | null;
}

export interface InterviewReport {
  id?: number;
  sessionId: number;
  overallScore: number;
  communication: number;
  grammar: number;
  pronunciation: number;
  articulation: number;
  confidence: number;
  fluency: number;
  technicalKnowledge: number;
  strengthsJson?: string[];
  weaknessesJson?: string[];
  suggestedPracticeJson?: string[];
  strengths?: string[];
  weaknesses?: string[];
  suggestedPractice?: string[];
}

export interface SessionDetail {
  session: InterviewSession;
  turns: InterviewTurn[];
  report: InterviewReport | null;
}

export interface AnswerResult {
  userTurn: InterviewTurn;
  aiTurn: InterviewTurn;
  shouldEnd: boolean;
  transcript?: string;
}

export interface InterviewSetup {
  jobTitle: string;
  experienceLevel: string;
  language: string;
}

/** Client-side interview state machine — never listen while AI is "speaking". */
export type SessionUiStatus =
  | 'idle'
  | 'starting'
  | 'ai_speaking'
  | 'listening'
  | 'processing'
  | 'ended'
  | 'error';
