import { baseApi } from '@/api/baseApi';
import type { ApiError } from '@/api/apiError';
import type { ListArgs, MessageResponse, Page } from '@/types/common';
import { listParams, toPage } from '@/utils/lists';
import type { OwnPlaylist, Playlist } from '../playlists.types';
import { removeAndRestore } from './removeAndRestore';

interface PlaylistListResponse {
  playlists: Playlist[];
  totalPlaylist: number;
}

export const playlistsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPlaylists: build.query<Page<Playlist>, Omit<ListArgs, 'genre'>>({
      query: (args) => ({ url: '/playlist', params: listParams(args) }),
      transformResponse: ({ playlists, totalPlaylist }: PlaylistListResponse, _, args) =>
        toPage(playlists, args.page, args.limit, totalPlaylist),
      providesTags: ['Playlist'],
    }),
    getFeaturedPlaylists: build.query<Playlist[], number>({
      query: (limit) => ({ url: '/playlist/featured', params: { limit } }),
      transformResponse: ({ playlists }: { playlists: Playlist[] }) => playlists,
      providesTags: ['Playlist'],
    }),
    getMyPlaylists: build.query<OwnPlaylist[], void>({
      query: () => '/playlist/user/me',
      transformResponse: ({ playlists }: { playlists: OwnPlaylist[] }) => playlists,
      providesTags: ['Playlist'],
    }),
    getPlaylist: build.query<Playlist, string>({
      query: (id) => `/playlist/${id}`,
      transformResponse: ({ playlist }: { playlist: Playlist }) => playlist,
      providesTags: ['Playlist'],
    }),
    createPlaylist: build.mutation<{ playlist: { _id: string } }, FormData>({
      query: (body) => ({ url: '/playlist', method: 'POST', body }),
      invalidatesTags: ['Playlist'],
    }),
    updatePlaylist: build.mutation<unknown, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/playlist/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Playlist', 'Profile'],
    }),
    deletePlaylist: build.mutation<MessageResponse, string>({
      query: (id) => ({ url: `/playlist/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Playlist', 'Profile'],
    }),
    addSongsToPlaylist: build.mutation<unknown, { id: string; songIds: string[] }>({
      query: ({ id, songIds }) => ({
        url: `/playlist/${id}/add-songs`,
        method: 'PUT',
        body: { songIds },
      }),
      invalidatesTags: ['Playlist'],
    }),
    removeSongFromPlaylist: build.mutation<null, { id: string; songId: string }>({
      queryFn: ({ id, songId }, _api, _extra, request) =>
        removeAndRestore({
          request,
          playlistId: id,
          list: 'songs',
          memberId: songId,
          remove: { url: `/playlist/${id}/remove-songs/${songId}`, method: 'PUT' },
          restore: (songIds) => [
            { url: `/playlist/${id}/add-songs`, method: 'PUT', body: { songIds } },
          ],
        }),
      invalidatesTags: ['Playlist'],
    }),
    addCollaborator: build.mutation<MessageResponse, { id: string; userId: string }>({
      query: ({ id, userId }) => ({
        url: `/playlist/${id}/add-colaborator`,
        method: 'PUT',
        body: { userId },
      }),
      invalidatesTags: ['Playlist'],
      transformErrorResponse: (error: ApiError): ApiError =>
        /cast to objectid/i.test(error.message)
          ? { kind: 'notFound', message: "That isn't a valid user ID." }
          : error,
    }),
    removeCollaborator: build.mutation<null, { id: string; userId: string }>({
      queryFn: ({ id, userId }, _api, _extra, request) =>
        removeAndRestore({
          request,
          playlistId: id,
          list: 'collaborators',
          memberId: userId,
          remove: { url: `/playlist/${id}/remove-colaborator`, method: 'PUT', body: { userId } },
          restore: (userIds) =>
            userIds.map((restoredId) => ({
              url: `/playlist/${id}/add-colaborator`,
              method: 'PUT',
              body: { userId: restoredId },
            })),
        }),
      invalidatesTags: ['Playlist'],
    }),
  }),
});

export const {
  useGetPlaylistsQuery,
  useGetFeaturedPlaylistsQuery,
  useGetMyPlaylistsQuery,
  useGetPlaylistQuery,
  useCreatePlaylistMutation,
  useUpdatePlaylistMutation,
  useDeletePlaylistMutation,
  useAddSongsToPlaylistMutation,
  useRemoveSongFromPlaylistMutation,
  useAddCollaboratorMutation,
  useRemoveCollaboratorMutation,
} = playlistsApi;
