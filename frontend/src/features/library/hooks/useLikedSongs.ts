import { useMemo } from 'react';
import { useSession } from '@/features/auth/hooks/useSession';
import { useSongsByIds } from '@/features/songs/hooks/useSongLookup';

/** The profile lists liked songs without audio or artist names, so look them up. */
export const useLikedSongs = () => {
  const { user, error, refetch } = useSession();
  const newestFirst = useMemo(
    () => user?.likedSongs.map((song) => song._id).reverse(),
    [user?.likedSongs],
  );
  const lookup = useSongsByIds(newestFirst);

  return {
    songs: lookup.songs,
    isLoading: (!user && !error) || lookup.isLoading,
    error: user ? lookup.error : error,
    refetch: () => {
      void refetch();
      void lookup.refetch();
    },
  };
};
