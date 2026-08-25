import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { articulationApi } from '../api/articulationApi';
import { getErrorMessage } from '../../../core/api/client';
import {
  ArticulationCategory,
  ArticulationFeedback,
  ArticulationItem,
  ArticulationUiStatus,
  AttemptResult,
  PracticeStartResult,
} from '../types/articulation.types';

interface ArticulationState {
  categories: ArticulationCategory[];
  status: ArticulationUiStatus;
  sessionId: number | null;
  category: ArticulationCategory | null;
  currentItem: ArticulationItem | null;
  currentIndex: number;
  totalItems: number;
  modelPrompt: string | null;
  modelAudioUrl: string | null;
  coachAudioUrl: string | null;
  latestFeedback: ArticulationFeedback | null;
  shouldRetry: boolean;
  completed: boolean;
  error: string | null;
  passCount: number;
  attemptCount: number;
}

const initialState: ArticulationState = {
  categories: [],
  status: 'idle',
  sessionId: null,
  category: null,
  currentItem: null,
  currentIndex: 0,
  totalItems: 0,
  modelPrompt: null,
  modelAudioUrl: null,
  coachAudioUrl: null,
  latestFeedback: null,
  shouldRetry: false,
  completed: false,
  error: null,
  passCount: 0,
  attemptCount: 0,
};

export const fetchCategories = createAsyncThunk(
  'articulation/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await articulationApi.listCategories();
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const startPractice = createAsyncThunk(
  'articulation/startPractice',
  async (categoryId: number, { rejectWithValue }) => {
    try {
      return await articulationApi.startSession(categoryId);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const submitPracticeAttempt = createAsyncThunk(
  'articulation/submitAttempt',
  async (text: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { articulation: ArticulationState };
      const id = state.articulation.sessionId;
      if (!id) throw new Error('No active practice session');
      return await articulationApi.submitAttempt(id, text);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const submitPracticeAudioAttempt = createAsyncThunk(
  'articulation/submitAudioAttempt',
  async (fileUri: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { articulation: ArticulationState };
      const id = state.articulation.sessionId;
      if (!id) throw new Error('No active practice session');
      return await articulationApi.submitAudioAttempt(id, fileUri);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

const articulationSlice = createSlice({
  name: 'articulation',
  initialState,
  reducers: {
    resetArticulation() {
      return { ...initialState };
    },
    clearArticulationError(state) {
      state.error = null;
    },
    continueAfterFeedback(state) {
      if (state.completed) {
        state.status = 'completed';
        return;
      }
      state.latestFeedback = null;
      state.shouldRetry = false;
      state.status = 'ready';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(
        fetchCategories.fulfilled,
        (state, action: PayloadAction<ArticulationCategory[]>) => {
          state.categories = action.payload;
          state.status = 'idle';
        },
      )
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'error';
        state.error = (action.payload as string) ?? 'Failed to load categories';
      })
      .addCase(startPractice.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.latestFeedback = null;
        state.completed = false;
        state.passCount = 0;
        state.attemptCount = 0;
      })
      .addCase(
        startPractice.fulfilled,
        (state, action: PayloadAction<PracticeStartResult>) => {
          state.sessionId = action.payload.session.id;
          state.category = action.payload.category;
          state.currentItem = action.payload.currentItem;
          state.currentIndex = action.payload.currentIndex;
          state.totalItems = action.payload.totalItems;
          state.modelPrompt = action.payload.modelPrompt;
          state.modelAudioUrl = action.payload.modelAudioUrl;
          state.coachAudioUrl = null;
          state.status = 'ready';
        },
      )
      .addCase(startPractice.rejected, (state, action) => {
        state.status = 'error';
        state.error = (action.payload as string) ?? 'Failed to start practice';
      })
      .addCase(submitPracticeAttempt.pending, (state) => {
        state.status = 'processing';
        state.error = null;
      })
      .addCase(
        submitPracticeAttempt.fulfilled,
        (state, action: PayloadAction<AttemptResult>) => {
          applyAttemptResult(state, action.payload);
        },
      )
      .addCase(submitPracticeAttempt.rejected, (state, action) => {
        state.status = 'ready';
        state.error = (action.payload as string) ?? 'Attempt failed';
      })
      .addCase(submitPracticeAudioAttempt.pending, (state) => {
        state.status = 'processing';
        state.error = null;
      })
      .addCase(
        submitPracticeAudioAttempt.fulfilled,
        (state, action: PayloadAction<AttemptResult>) => {
          applyAttemptResult(state, action.payload);
        },
      )
      .addCase(submitPracticeAudioAttempt.rejected, (state, action) => {
        state.status = 'ready';
        state.error =
          (action.payload as string) ??
          'Voice attempt failed. Type your repetition, or install Whisper.';
      });
  },
});

function applyAttemptResult(state: ArticulationState, payload: AttemptResult) {
  state.attemptCount += 1;
  state.latestFeedback = payload.feedback;
  state.shouldRetry = payload.shouldRetry;
  state.completed = payload.completed;
  state.currentItem = payload.currentItem;
  state.currentIndex = payload.currentIndex;
  state.totalItems = payload.totalItems;
  state.modelPrompt = payload.modelPrompt;
  state.modelAudioUrl = payload.modelAudioUrl;
  state.coachAudioUrl = payload.coachAudioUrl;
  if (payload.feedback.passed) {
    state.passCount += 1;
  }
  state.status = payload.completed ? 'completed' : 'feedback';
}
export const {
  resetArticulation,
  clearArticulationError,
  continueAfterFeedback,
} = articulationSlice.actions;

export default articulationSlice.reducer;
