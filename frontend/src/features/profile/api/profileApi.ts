import { baseApi } from '@/api/baseApi';
import { adjustSongLikes } from '@/features/songs/api/adjustSongLikes';
import type { MessageResponse } from '@/types/common';
import { uniqueById } from '@/utils/lists';
import type { Profile } from '../profile.types';

interface LikeSongResponse extends MessageResponse {
  likedSongs: string[];
}

export const profileApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getProfile: build.query<Profile, void>({
      query: () => '/users/profile',
      // Following a playlist twice stores it twice on the backend.
      transformResponse: (profile: Profile) => ({
        ...profile,
        followedPlaylists: uniqueById(profile.followedPlaylists),
      }),
      providesTags: ['Profile'],
    }),
    updateProfile: build.mutation<unknown, FormData>({
      query: (body) => ({ url: '/users/profile', method: 'PUT', body }),
      invalidatesTags: ['Profile', 'Playlist'],
    }),
    toggleLikeSong: build.mutation<LikeSongResponse, string>({
      query: (songId) => ({ url: `/users/like-songs/${songId}`, method: 'PUT' }),
      // The response holds the new liked list, so update the cache instead of refetching.
      onQueryStarted: async (songId, { dispatch, getState, queryFulfilled }) => {
        const { data: before } = profileApi.endpoints.getProfile.select()(getState());
        const wasLiked = before?.likedSongs.some(({ _id }) => _id === songId);
        try {
          const { data } = await queryFulfilled;
          dispatch(
            profileApi.util.updateQueryData('getProfile', undefined, (profile) => {
              profile.likedSongs = data.likedSongs.map((_id) => ({ _id }));
            }),
          );
          dispatch(adjustSongLikes(songId, wasLiked ? -1 : 1));
        } catch {
          // Nothing was changed, and the button reports the error.
        }
      },
    }),
    toggleFollowArtist: build.mutation<MessageResponse, string>({
      query: (artistId) => ({ url: `/users/follow-artist/${artistId}`, method: 'PUT' }),
      invalidatesTags: ['Profile', 'Artist'],
    }),
    toggleFollowPlaylist: build.mutation<MessageResponse, string>({
      query: (id) => ({ url: `/users/follow-playlist/${id}`, method: 'PUT' }),
      invalidatesTags: ['Profile', 'Playlist'],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useToggleLikeSongMutation,
  useToggleFollowArtistMutation,
  useToggleFollowPlaylistMutation,
} = profileApi;
