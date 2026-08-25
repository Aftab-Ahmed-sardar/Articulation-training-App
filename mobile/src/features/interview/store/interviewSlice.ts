import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { interviewApi } from '../api/interviewApi';
import { getErrorMessage } from '../../../core/api/client';
import {
  InterviewSetup,
  InterviewTurn,
  SessionDetail,
  SessionUiStatus,
  InterviewReport,
} from '../types/interview.types';

interface InterviewState {
  setup: InterviewSetup;
  sessionId: number | null;
  status: SessionUiStatus;
  turns: InterviewTurn[];
  currentQuestion: string | null;
  latestCorrection: InterviewTurn['correction'];
  report: InterviewReport | null;
  error: string | null;
  processingHint: string | null;
}

const initialState: InterviewState = {
  setup: {
    jobTitle: 'React Native Developer',
    experienceLevel: '2 Years',
    language: 'English',
  },
  sessionId: null,
  status: 'idle',
  turns: [],
  currentQuestion: null,
  latestCorrection: null,
  report: null,
  error: null,
  processingHint: null,
};

function extractQuestion(turn: InterviewTurn | undefined): string | null {
  if (!turn) return null;
  const metaQ = turn.meta?.nextQuestion;
  if (typeof metaQ === 'string' && metaQ.trim()) return metaQ;
  return turn.text;
}

export const startInterview = createAsyncThunk(
  'interview/start',
  async (setup: InterviewSetup, { rejectWithValue }) => {
    try {
      return await interviewApi.create(setup);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const submitAnswer = createAsyncThunk(
  'interview/submitAnswer',
  async (text: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { interview: InterviewState };
      const id = state.interview.sessionId;
      if (!id) throw new Error('No active session');
      return await interviewApi.answerText(id, text);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const submitAudioAnswer = createAsyncThunk(
  'interview/submitAudioAnswer',
  async (fileUri: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { interview: InterviewState };
      const id = state.interview.sessionId;
      if (!id) throw new Error('No active session');
      return await interviewApi.answerAudio(id, fileUri);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const endInterview = createAsyncThunk(
  'interview/end',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { interview: InterviewState };
      const id = state.interview.sessionId;
      if (!id) throw new Error('No active session');
      return await interviewApi.end(id);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const loadReport = createAsyncThunk(
  'interview/loadReport',
  async (sessionId: number, { rejectWithValue }) => {
    try {
      const data = await interviewApi.getReport(sessionId);
      return {
        sessionId: data.sessionId,
        overallScore: data.overallScore,
        communication: data.scores.communication,
        grammar: data.scores.grammar,
        pronunciation: data.scores.pronunciation,
        articulation: data.scores.articulation,
        confidence: data.scores.confidence,
        fluency: data.scores.fluency,
        technicalKnowledge: data.scores.technicalKnowledge,
        strengths: data.strengths,
        weaknesses: data.weaknesses,
        suggestedPractice: data.suggestedPractice,
      } satisfies InterviewReport;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setSetup(state, action: PayloadAction<Partial<InterviewSetup>>) {
      state.setup = { ...state.setup, ...action.payload };
    },
    /** After AI text is "spoken" (or skipped), move to listening. */
    markAiFinishedSpeaking(state) {
      if (state.status === 'ai_speaking') {
        state.status = 'listening';
      }
    },
    resetInterview() {
      return { ...initialState };
    },
    clearInterviewError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startInterview.pending, (state) => {
        state.status = 'starting';
        state.error = null;
        state.turns = [];
        state.report = null;
      })
      .addCase(startInterview.fulfilled, (state, action: PayloadAction<SessionDetail>) => {
        state.sessionId = action.payload.session.id;
        state.turns = action.payload.turns;
        state.status = 'ai_speaking';
        const opening = action.payload.turns.find((t) => t.role === 'ai');
        state.currentQuestion = extractQuestion(opening);
        state.latestCorrection = null;
      })
      .addCase(startInterview.rejected, (state, action) => {
        state.status = 'error';
        state.error = (action.payload as string) ?? 'Failed to start interview';
      })
      .addCase(submitAnswer.pending, (state) => {
        state.status = 'processing';
        state.processingHint = 'Analyzing your answer…';
        state.error = null;
      })
      .addCase(submitAnswer.fulfilled, (state, action) => {
        state.turns.push(action.payload.userTurn, action.payload.aiTurn);
        state.latestCorrection = action.payload.aiTurn.correction;
        state.currentQuestion = extractQuestion(action.payload.aiTurn);
        if (action.payload.shouldEnd) {
          state.status = 'ended';
        } else {
          state.status = 'ai_speaking';
        }
        state.processingHint = null;
      })
      .addCase(submitAnswer.rejected, (state, action) => {
        state.status = 'listening';
        state.error = (action.payload as string) ?? 'Failed to submit answer';
        state.processingHint = null;
      })
      .addCase(submitAudioAnswer.pending, (state) => {
        state.status = 'processing';
        state.processingHint = 'Transcribing your voice…';
        state.error = null;
      })
      .addCase(submitAudioAnswer.fulfilled, (state, action) => {
        state.turns.push(action.payload.userTurn, action.payload.aiTurn);
        state.latestCorrection = action.payload.aiTurn.correction;
        state.currentQuestion = extractQuestion(action.payload.aiTurn);
        if (action.payload.shouldEnd) {
          state.status = 'ended';
        } else {
          state.status = 'ai_speaking';
        }
        state.processingHint = null;
      })
      .addCase(submitAudioAnswer.rejected, (state, action) => {
        state.status = 'listening';
        state.error =
          (action.payload as string) ??
          'Voice upload failed. Type your answer, or install Whisper for STT.';
        state.processingHint = null;
      })
      .addCase(endInterview.pending, (state) => {
        state.status = 'processing';
        state.processingHint = 'Generating your report…';
      })
      .addCase(endInterview.fulfilled, (state, action) => {
        state.status = 'ended';
        state.turns = action.payload.turns;
        state.report = action.payload.report;
        state.processingHint = null;
      })
      .addCase(endInterview.rejected, (state, action) => {
        state.status = 'listening';
        state.error = (action.payload as string) ?? 'Failed to end interview';
        state.processingHint = null;
      })
      .addCase(loadReport.fulfilled, (state, action) => {
        state.report = action.payload;
      });
  },
});

export const {
  setSetup,
  markAiFinishedSpeaking,
  resetInterview,
  clearInterviewError,
} = interviewSlice.actions;

export default interviewSlice.reducer;
