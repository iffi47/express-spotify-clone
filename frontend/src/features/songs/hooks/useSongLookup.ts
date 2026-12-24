import { useMemo } from 'react';
import { useGetAllSongsQuery } from '../api/songsApi';
import type { Song } from '../songs.types';

/** Turns song ids into full songs, dropping ids whose song was deleted. */
export const useSongsByIds = (ids: string[] | undefined) => {
  const { data, isLoading, error, refetch } = useGetAllSongsQuery();
  const songs = useMemo(() => {
    const byId = new Map(data?.map((song) => [song._id, song]));
    return (ids ?? []).map((id) => byId.get(id)).filter((song): song is Song => Boolean(song));
  }, [data, ids]);
  return { songs, isLoading, error, refetch };
};

export const useAlbumSongs = (albumId: string) => {
  const { data, isLoading, error, refetch } = useGetAllSongsQuery();
  const songs = useMemo(
    () => data?.filter((song) => song.album?.some((album) => album?._id === albumId)) ?? [],
    [data, albumId],
  );
  return { songs, isLoading, error, refetch };
};
