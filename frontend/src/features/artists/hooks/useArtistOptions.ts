import { useMemo } from 'react';
import { uniqueSorted } from '@/utils/lists';
import { useGetAllArtistsQuery } from '../api/artistsApi';

export const useArtistOptions = () => {
  const { data, isLoading } = useGetAllArtistsQuery();
  const options = useMemo(
    () => data?.map((artist) => ({ id: artist._id, label: artist.name })) ?? [],
    [data],
  );
  return { options, isLoading };
};

export const useArtistGenres = () => {
  const { data } = useGetAllArtistsQuery();
  return useMemo(() => uniqueSorted(data?.flatMap((artist) => artist.genres) ?? []), [data]);
};
