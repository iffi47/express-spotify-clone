import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { tokenStorage } from './tokenStorage';

/** Only the token lives here. The user comes from the cached profile query. */
export interface AuthState {
  token: string | null;
}

export const authSlice = createSlice({
  name: 'auth',
  initialState: (): AuthState => ({ token: tokenStorage.load() }),
  reducers: {
    sessionStarted: (state, { payload }: PayloadAction<{ token: string }>) => {
      state.token = payload.token;
    },
    loggedOut: (state) => {
      state.token = null;
    },
  },
});

export const { sessionStarted, loggedOut } = authSlice.actions;
