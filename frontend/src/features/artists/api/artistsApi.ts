import { baseApi } from '@/api/baseApi';
import type { ApiError } from '@/api/apiError';
import { NO_LIMIT } from '@/constants/config';
import type { ListArgs, MessageResponse, Page } from '@/types/common';
import { listParams, toPage } from '@/utils/lists';
import type { Artist, ArtistDetails } from '../artists.types';

interface ArtistListResponse {
  artists: Artist[];
  totalArtist: number;
}

interface RankedSong {
  _id: string;
  artist: string;
}

/** The ranking endpoints answer "Data not found!" when there is nothing to rank. */
const emptyWhenNotFound = <T>(error: ApiError) =>
  error.kind === 'notFound' ? { data: [] as T[] } : { error };

export const artistsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getArtists: build.query<Page<Artist>, ListArgs>({
      query: (args) => ({
        url: '/artist',
        params: { ...listParams(args), ...(args.genre && { genre: args.genre }) },
      }),
      transformResponse: ({ artists, totalArtist }: ArtistListResponse, _, args) =>
        toPage(artists, args.page, args.limit, totalArtist),
      providesTags: ['Artist'],
    }),
    getAllArtists: build.query<Artist[], void>({
      query: () => ({ url: '/artist', params: { page: 1, limit: NO_LIMIT } }),
      transformResponse: ({ artists }: ArtistListResponse) => artists,
      providesTags: ['Artist'],
    }),
    getTopArtists: build.query<Artist[], number>({
      queryFn: async (limit, _api, _extra, request) => {
        const { data, error } = await request({ url: '/artist/top', params: { limit } });
        return error ? emptyWhenNotFound(error) : { data: (data as ArtistListResponse).artists };
      },
      providesTags: ['Artist'],
    }),
    getArtist: build.query<ArtistDetails, string>({
      query: (id) => `/artist/${id}`,
      providesTags: ['Artist'],
    }),
    // The backend ranks every song and ignores the artist, so ask for the whole
    // ranking and keep this artist's songs.
    getArtistTopSongIds: build.query<string[], string>({
      queryFn: async (id, _api, _extra, request) => {
        const { data, error } = await request({
          url: `/artist/${id}/top-songs`,
          params: { limit: NO_LIMIT },
        });
        if (error) return emptyWhenNotFound(error);
        const { songs } = data as { songs: RankedSong[] };
        return { data: songs.filter((song) => song.artist === id).map((song) => song._id) };
      },
      providesTags: ['Song', 'Artist'],
    }),
    createArtist: build.mutation<Artist, FormData>({
      query: (body) => ({ url: '/artist', method: 'POST', body }),
      invalidatesTags: ['Artist'],
    }),
    updateArtist: build.mutation<Artist, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/artist/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Artist', 'Song', 'Album', 'Profile'],
    }),
    deleteArtist: build.mutation<MessageResponse, string>({
      query: (id) => ({ url: `/artist/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Artist', 'Song', 'Album', 'Playlist', 'Profile'],
    }),
  }),
});

export const {
  useGetArtistsQuery,
  useGetAllArtistsQuery,
  useGetTopArtistsQuery,
  useGetArtistQuery,
  useGetArtistTopSongIdsQuery,
  useCreateArtistMutation,
  useUpdateArtistMutation,
  useDeleteArtistMutation,
} = artistsApi;
