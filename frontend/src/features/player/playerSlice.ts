import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { loggedOut } from '@/features/auth/authSlice';
import type { PlayerStatus, Track } from './player.types';

interface PlayerState {
  queue: Track[];
  currentIndex: number;
  /** Changes whenever a track has to be loaded, including replays of the same one. */
  loadId: number;
  isPlaying: boolean;
  status: PlayerStatus;
  errorMessage: string | null;
  volume: number;
  isMuted: boolean;
}

const initialState: PlayerState = {
  queue: [],
  currentIndex: -1,
  loadId: 0,
  isPlaying: false,
  status: 'idle',
  errorMessage: null,
  volume: 0.8,
  isMuted: false,
};

const load = (state: PlayerState, index: number, isPlaying = true) => {
  state.currentIndex = index;
  state.loadId += 1;
  state.isPlaying = isPlaying;
  state.status = 'loading';
  state.errorMessage = null;
};

const reset = (state: PlayerState) => {
  state.queue = [];
  state.currentIndex = -1;
  state.loadId += 1;
  state.isPlaying = false;
  state.status = 'idle';
  state.errorMessage = null;
};

export const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    queuePlayed: (state, { payload }: PayloadAction<{ tracks: Track[]; startIndex: number }>) => {
      if (!payload.tracks[payload.startIndex]) return;
      state.queue = payload.tracks;
      load(state, payload.startIndex);
    },
    trackQueued: (state, { payload }: PayloadAction<Track>) => {
      state.queue.push(payload);
      if (state.currentIndex === -1) load(state, 0);
    },
    trackRemoved: (state, { payload: index }: PayloadAction<number>) => {
      if (!state.queue[index]) return;
      state.queue.splice(index, 1);
      if (state.queue.length === 0) reset(state);
      else if (index < state.currentIndex) state.currentIndex -= 1;
      else if (index === state.currentIndex) {
        load(state, Math.min(index, state.queue.length - 1), state.isPlaying);
      }
    },
    queueCleared: reset,
    jumpedTo: (state, { payload: index }: PayloadAction<number>) => {
      if (state.queue[index]) load(state, index);
    },
    /** Next track, or stop at the end of the queue. */
    skippedNext: (state) => {
      if (state.currentIndex < state.queue.length - 1) load(state, state.currentIndex + 1);
      else state.isPlaying = false;
    },
    skippedPrevious: (state) => {
      if (state.currentIndex > 0) load(state, state.currentIndex - 1);
    },
    playbackToggled: (state) => {
      if (state.currentIndex === -1) return;
      // Pressing play after a failure tries the track again.
      if (state.status === 'error') load(state, state.currentIndex);
      else state.isPlaying = !state.isPlaying;
    },
    playbackPaused: (state) => {
      state.isPlaying = false;
    },
    trackReady: (state) => {
      state.status = 'ready';
    },
    trackFailed: (state, { payload }: PayloadAction<string>) => {
      state.status = 'error';
      state.errorMessage = payload;
      state.isPlaying = false;
    },
    volumeChanged: (state, { payload }: PayloadAction<number>) => {
      state.volume = Math.min(1, Math.max(0, payload));
      state.isMuted = false;
    },
    muteToggled: (state) => {
      state.isMuted = !state.isMuted;
    },
  },
  extraReducers: (builder) => builder.addCase(loggedOut, reset),
});

export const {
  queuePlayed,
  trackQueued,
  trackRemoved,
  queueCleared,
  jumpedTo,
  skippedNext,
  skippedPrevious,
  playbackToggled,
  playbackPaused,
  trackReady,
  trackFailed,
  volumeChanged,
  muteToggled,
} = playerSlice.actions;
