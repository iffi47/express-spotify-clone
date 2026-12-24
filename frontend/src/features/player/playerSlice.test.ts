import { loggedOut } from '@/features/auth/authSlice';
import type { Track } from './player.types';
import {
  jumpedTo,
  playbackToggled,
  playerSlice,
  queuePlayed,
  skippedNext,
  skippedPrevious,
  trackFailed,
  trackQueued,
  trackReady,
  trackRemoved,
  volumeChanged,
  muteToggled,
} from './playerSlice';

const track = (songId: string): Track => ({
  songId,
  title: songId,
  artistName: 'Artist',
  coverImage: '',
  duration: 10,
});
const { reducer } = playerSlice;
const playing = (startIndex = 0) =>
  reducer(undefined, queuePlayed({ tracks: ['a', 'b', 'c'].map(track), startIndex }));

it('starts a queue at the chosen song', () => {
  expect(playing(1)).toMatchObject({ currentIndex: 1, isPlaying: true, status: 'loading' });
});

it('ignores a start position outside the queue', () => {
  expect(reducer(undefined, queuePlayed({ tracks: [], startIndex: 0 })).currentIndex).toBe(-1);
});

it('moves through the queue and stops at the end', () => {
  const last = reducer(playing(1), skippedNext());
  expect(last).toMatchObject({ currentIndex: 2, isPlaying: true });
  expect(reducer(last, skippedNext())).toMatchObject({ currentIndex: 2, isPlaying: false });
  expect(reducer(last, skippedPrevious()).currentIndex).toBe(1);
});

it('reloads when the same song is started again', () => {
  const state = playing();
  expect(reducer(state, jumpedTo(0)).loadId).toBeGreaterThan(state.loadId);
});

it('keeps the current song when an earlier one is removed', () => {
  const state = playing(2);
  const next = reducer(state, trackRemoved(0));
  expect(next).toMatchObject({ currentIndex: 1, loadId: state.loadId });
  expect(next.queue[next.currentIndex]?.songId).toBe('c');
});

it('loads the following song when the current one is removed', () => {
  const next = reducer(playing(1), trackRemoved(1));
  expect(next.queue[next.currentIndex]?.songId).toBe('c');
  expect(next.status).toBe('loading');
});

it('empties when the only song is removed', () => {
  const one = reducer(undefined, trackQueued(track('a')));
  expect(reducer(one, trackRemoved(0))).toMatchObject({ currentIndex: -1, status: 'idle' });
});

it('retries a failed song when play is pressed', () => {
  const failed = reducer(playing(), trackFailed('Broken'));
  expect(failed).toMatchObject({ isPlaying: false, errorMessage: 'Broken' });
  expect(reducer(failed, playbackToggled())).toMatchObject({ isPlaying: true, status: 'loading' });
});

it('pauses and resumes without reloading', () => {
  const ready = reducer(playing(), trackReady());
  const paused = reducer(ready, playbackToggled());
  expect(paused).toMatchObject({ isPlaying: false, loadId: ready.loadId });
});

it('unmutes when the volume is changed', () => {
  const muted = reducer(playing(), muteToggled());
  expect(reducer(muted, volumeChanged(1.4))).toMatchObject({ isMuted: false, volume: 1 });
});

it('clears on logout', () => {
  expect(reducer(playing(), loggedOut()).queue).toEqual([]);
});
