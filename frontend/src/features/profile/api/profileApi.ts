import { baseApi } from '@/api/baseApi';
import type { MessageResponse } from '@/types/common';
import { uniqueById } from '@/utils/lists';
import type { Profile } from '../profile.types';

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
    toggleLikeSong: build.mutation<MessageResponse, string>({
      query: (songId) => ({ url: `/users/like-songs/${songId}`, method: 'PUT' }),
      invalidatesTags: ['Profile', 'Song'],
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
