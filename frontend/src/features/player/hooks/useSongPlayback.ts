import { useAppSelector } from '@/app/hooks';
import type { Song } from '@/features/songs/songs.types';
import { selectCurrentTrack } from '../playerSelectors';
import { usePlayer } from './usePlayer';

/** Connects a list of songs to the player: which one is on, and how to start one. */
export const useSongPlayback = (songs: Song[]) => {
  const player = usePlayer();
  const activeSongId = useAppSelector(selectCurrentTrack)?.songId;
  const isPlaying = useAppSelector((state) => state.player.isPlaying);
  const isListActive = songs.some((song) => song._id === activeSongId);

  const toggleAt = (index: number) => {
    if (songs[index]?._id === activeSongId) player.toggle();
    else player.playSongs(songs, index);
  };

  return {
    activeSongId,
    isPlaying,
    isListPlaying: isListActive && isPlaying,
    toggleAt,
    toggleList: () => (isListActive ? player.toggle() : player.playSongs(songs)),
  };
};
