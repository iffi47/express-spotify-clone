import { useAppSelector } from '@/app/hooks';
import { useGetMyPlaylistsQuery, useGetPlaylistQuery } from '../api/playlistsApi';
import type { Playlist } from '../playlists.types';

/**
 * The detail endpoint refuses private playlists even to their owner, so the
 * user's own private playlists are read from their playlist list instead.
 */
export const usePlaylistDetails = (id: string) => {
  const isLoggedIn = useAppSelector((state) => Boolean(state.auth.token));
  const mine = useGetMyPlaylistsQuery(undefined, { skip: !isLoggedIn });
  const ownPrivate = mine.data?.find((playlist) => playlist._id === id && !playlist.isPublic);

  const detail = useGetPlaylistQuery(id, { skip: mine.isLoading || Boolean(ownPrivate) });

  const playlist: Playlist | undefined = ownPrivate
    ? { ...ownPrivate, collaborators: ownPrivate.collaborators.map((_id) => ({ _id, name: '' })) }
    : detail.currentData;

  return {
    playlist,
    isLoading: mine.isLoading || (!ownPrivate && !playlist && detail.isFetching),
    error: ownPrivate ? undefined : detail.error,
    refetch: detail.refetch,
  };
};
