import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Severity = 'success' | 'error' | 'info';

export interface Notification {
  id: number;
  message: string;
  severity: Severity;
}

interface NotificationsState {
  current: Notification | null;
}

const initialState: NotificationsState = { current: null };

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notified: (state, { payload }: PayloadAction<Omit<Notification, 'id'>>) => {
      state.current = { ...payload, id: (state.current?.id ?? 0) + 1 };
    },
    dismissed: (state) => {
      state.current = null;
    },
  },
});

export const { notified, dismissed } = notificationsSlice.actions;
