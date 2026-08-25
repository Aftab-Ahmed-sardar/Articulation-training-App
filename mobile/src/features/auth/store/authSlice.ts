import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthResult, User } from '../../../core/types/auth';
import { tokenStorage } from '../../../core/storage/tokenStorage';
import { authApi } from '../api/authApi';
import { getErrorMessage } from '../../../core/api/client';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  bootstrapped: boolean;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  error: null,
  bootstrapped: false,
};

/** Restore session from stored JWT on app launch. */
export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  const token = await tokenStorage.getAccessToken();
  if (!token) return null;
  const user = await authApi.me();
  return user;
});

export const register = createAsyncThunk(
  'auth/register',
  async (payload: { email: string; password: string; name: string }, { rejectWithValue }) => {
    try {
      const result = await authApi.register(payload);
      await tokenStorage.setAccessToken(result.tokens.accessToken);
      return result;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const result = await authApi.login(payload);
      await tokenStorage.setAccessToken(result.tokens.accessToken);
      return result;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await tokenStorage.clear();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(bootstrapAuth.fulfilled, (state, action: PayloadAction<User | null>) => {
        state.bootstrapped = true;
        if (action.payload) {
          state.user = action.payload;
          state.status = 'authenticated';
        } else {
          state.user = null;
          state.status = 'unauthenticated';
        }
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.bootstrapped = true;
        state.user = null;
        state.status = 'unauthenticated';
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<AuthResult>) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.error = (action.payload as string) ?? 'Registration failed';
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<AuthResult>) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.error = (action.payload as string) ?? 'Login failed';
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
