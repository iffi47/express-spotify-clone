import type { RootState } from '@/app/store';

export const selectCurrentTrack = ({ player }: RootState) => player.queue[player.currentIndex];
export const selectHasNext = ({ player }: RootState) =>
  player.currentIndex < player.queue.length - 1;
