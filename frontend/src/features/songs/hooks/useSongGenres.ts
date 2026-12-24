import { useMemo } from 'react';
import { uniqueSorted } from '@/utils/lists';
import { useGetAllSongsQuery } from '../api/songsApi';

export const useSongGenres = () => {
  const { data } = useGetAllSongsQuery();
  return useMemo(() => uniqueSorted(data?.flatMap((song) => song.genre) ?? []), [data]);
};
