import { useSyncExternalStore } from 'react';
import { audioEngine } from '../audioEngine';

export const usePlaybackProgress = () =>
  useSyncExternalStore(audioEngine.subscribe, audioEngine.getProgress);
