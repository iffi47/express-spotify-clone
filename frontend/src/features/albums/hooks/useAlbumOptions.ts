import { useMemo } from 'react';
import { uniqueSorted } from '@/utils/lists';
import { useGetAllAlbumsQuery } from '../api/albumsApi';

export const useAlbumOptions = () => {
  const { data, isLoading } = useGetAllAlbumsQuery();
  const options = useMemo(
    () => data?.map((album) => ({ id: album._id, label: album.title })) ?? [],
    [data],
  );
  return { options, isLoading };
};

export const useAlbumGenres = () => {
  const { data } = useGetAllAlbumsQuery();
  return useMemo(() => uniqueSorted(data?.map((album) => album.genre ?? '') ?? []), [data]);
};
