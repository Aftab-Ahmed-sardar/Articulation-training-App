export interface ArticulationCategory {
  id: number;
  slug: string;
  title: string;
  type: 'phoneme' | 'technical_word' | string;
  description: string | null;
  itemCount?: number;
  sortOrder: number;
}

export interface ArticulationItem {
  id: number;
  categoryId: number;
  text: string;
  ipa: string | null;
  tipMouthPosition: string;
  tipNotes: string | null;
  exampleSentence: string | null;
  difficulty: number;
}

export interface ArticulationFeedback {
  score: number;
  passed: boolean;
  transcript: string;
  mouthPositionTip: string;
  coachingNotes: string;
  spokenReply: string;
  issues: string[];
}

export interface ArticulationAttempt {
  id: number;
  sessionId: number;
  itemId: number;
  userTranscript: string;
  score: number;
  passed: boolean;
  feedback: ArticulationFeedback;
  audioUrl: string | null;
  modelAudioUrl: string | null;
  createdAt: string;
}

export interface ArticulationSession {
  id: number;
  categoryId: number;
  status: string;
  currentItemIndex: number;
  startedAt: string;
  endedAt: string | null;
}

export interface PracticeStartResult {
  session: ArticulationSession;
  category: ArticulationCategory;
  items: ArticulationItem[];
  currentItem: ArticulationItem;
  currentIndex: number;
  totalItems: number;
  modelPrompt: string;
  modelAudioUrl: string | null;
  statusMessage?: string;
}

export interface AttemptResult {
  attempt: ArticulationAttempt;
  feedback: ArticulationFeedback;
  coachAudioUrl: string | null;
  advanced: boolean;
  completed: boolean;
  currentItem: ArticulationItem | null;
  currentIndex: number;
  totalItems: number;
  modelPrompt: string | null;
  modelAudioUrl: string | null;
  shouldRetry: boolean;
}

export type ArticulationUiStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'listening'
  | 'processing'
  | 'feedback'
  | 'completed'
  | 'error';
