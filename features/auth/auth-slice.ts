import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '@/store';
import type { AuthPayload, TokenPair, User } from '@/services/api/types';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'anonymous' | 'error';

export interface AuthState {
  user: User | null;
  tokens: TokenPair | null;
  status: AuthStatus;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  tokens: null,
  status: 'anonymous',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authRequestStarted(state) {
      state.status = 'loading';
      state.error = null;
    },
    authRequestFailed(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    sessionEstablished(state, action: PayloadAction<AuthPayload>) {
      state.user = action.payload.user;
      state.tokens = action.payload.tokens;
      state.status = 'authenticated';
      state.error = null;
    },
    currentUserLoaded(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.status = state.tokens ? 'authenticated' : state.status;
      state.error = null;
    },
    sessionEnded(state, action: PayloadAction<string | null | undefined>) {
      state.user = null;
      state.tokens = null;
      state.status = 'anonymous';
      state.error = action.payload ?? null;
    },
    clearSession(state) {
      state.user = null;
      state.tokens = null;
      state.status = 'anonymous';
      state.error = null;
    },
  },
});

export const {
  authRequestStarted,
  authRequestFailed,
  sessionEstablished,
  currentUserLoaded,
  sessionEnded,
  clearSession,
} = authSlice.actions;

export const selectAuth = (state: RootState) => state.auth;
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectAccessToken = (state: RootState) => state.auth.tokens?.access_token;
export const selectRefreshToken = (state: RootState) => state.auth.tokens?.refresh_token;
export const selectIsAuthenticated = (state: RootState) => Boolean(state.auth.tokens?.access_token);

export default authSlice.reducer;
