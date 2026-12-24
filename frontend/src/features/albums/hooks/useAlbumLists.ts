import { useMemo } from 'react';
import type { Album } from '../albums.types';
import { useGetAllAlbumsQuery } from '../api/albumsApi';

const byNewest = (a: Album, b: Album) => (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '');

const useSelectedAlbums = (select: (albums: Album[]) => Album[]) => {
  const { data, isLoading, error, refetch } = useGetAllAlbumsQuery();
  const albums = useMemo(() => select([...(data ?? [])].sort(byNewest)), [data, select]);
  return { albums, isLoading, error, refetch };
};

/** The backend's own new-releases endpoint never answers, so sort by release date. */
export const useNewAlbums = (count: number) =>
  useSelectedAlbums(useMemo(() => (albums: Album[]) => albums.slice(0, count), [count]));

export const useArtistAlbums = (artistId: string) =>
  useSelectedAlbums(
    useMemo(
      () => (albums: Album[]) => albums.filter((album) => album.artist?._id === artistId),
      [artistId],
    ),
  );
