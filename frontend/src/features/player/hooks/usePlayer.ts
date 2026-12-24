import { useMemo } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { songCover } from '@/features/songs/songCover';
import type { Song } from '@/features/songs/songs.types';
import { audioEngine } from '../audioEngine';
import type { Track } from '../player.types';
import {
  jumpedTo,
  muteToggled,
  playbackToggled,
  queueCleared,
  queuePlayed,
  skippedNext,
  skippedPrevious,
  trackQueued,
  trackRemoved,
  volumeChanged,
} from '../playerSlice';

const RESTART_AFTER_SECONDS = 3;

const toTrack = (song: Song): Track => ({
  songId: song._id,
  title: song.title,
  artistName: song.artist?.name ?? 'Unknown artist',
  coverImage: songCover(song),
  duration: song.duration,
});

/** Everything components may ask the player to do. */
export const usePlayer = () => {
  const dispatch = useAppDispatch();
  return useMemo(
    () => ({
      playSongs: (songs: Song[], startIndex = 0) =>
        dispatch(queuePlayed({ tracks: songs.map(toTrack), startIndex })),
      addToQueue: (song: Song) => dispatch(trackQueued(toTrack(song))),
      removeFromQueue: (index: number) => dispatch(trackRemoved(index)),
      clearQueue: () => dispatch(queueCleared()),
      jumpTo: (index: number) => dispatch(jumpedTo(index)),
      toggle: () => dispatch(playbackToggled()),
      next: () => dispatch(skippedNext()),
      previous: (isFirst: boolean) => {
        if (isFirst || audioEngine.getProgress().currentTime > RESTART_AFTER_SECONDS) {
          audioEngine.seek(0);
        } else {
          dispatch(skippedPrevious());
        }
      },
      seek: (seconds: number) => audioEngine.seek(seconds),
      setVolume: (volume: number) => dispatch(volumeChanged(volume)),
      toggleMute: () => dispatch(muteToggled()),
    }),
    [dispatch],
  );
};
