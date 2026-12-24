import { baseApi } from '@/api/baseApi';
import { NO_LIMIT } from '@/constants/config';
import type { ListArgs, MessageResponse, Page } from '@/types/common';
import { listParams, matchesGenre, paginate, toPage } from '@/utils/lists';
import type { Song, SongUpdate } from '../songs.types';

interface SongListResponse {
  songs: Song[];
  totalSongs: number;
}

export const songsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // The backend filters songs on a field that does not exist ("genres"), so a
    // genre filter always returns nothing. Genre is applied here instead.
    getSongs: build.query<Page<Song>, ListArgs>({
      query: (args) => ({ url: '/song', params: listParams(args, 'search', Boolean(args.genre)) }),
      transformResponse: ({ songs, totalSongs }: SongListResponse, _, args) =>
        args.genre
          ? paginate(
              songs.filter((song) => matchesGenre(song.genre, args.genre!)),
              args,
            )
          : toPage(songs, args.page, args.limit, totalSongs),
      providesTags: ['Song'],
    }),
    /** Every song, used to resolve the bare song ids other endpoints return. */
    getAllSongs: build.query<Song[], void>({
      query: () => ({ url: '/song', params: { page: 1, limit: NO_LIMIT } }),
      transformResponse: ({ songs }: SongListResponse) => songs,
      providesTags: ['Song'],
    }),
    getTopSongs: build.query<Song[], number>({
      query: (limit) => ({ url: '/song/top', params: { limit } }),
      transformResponse: ({ songs }: { songs: Song[] }) => songs,
      providesTags: ['Song'],
    }),
    getNewSongs: build.query<Song[], number>({
      query: (limit) => ({ url: '/song/new-releases', params: { limit } }),
      transformResponse: ({ songs }: { songs: Song[] }) => songs,
      providesTags: ['Song'],
    }),
    /** Counts as a play on the backend, so only the player calls it. */
    getSongForPlayback: build.query<Song, string>({
      query: (id) => `/song/${id}`,
    }),
    createSong: build.mutation<{ song: unknown }, FormData>({
      query: (body) => ({ url: '/song', method: 'POST', body }),
      invalidatesTags: ['Song', 'Artist', 'Album'],
    }),
    updateSong: build.mutation<unknown, { id: string; changes: SongUpdate }>({
      query: ({ id, changes }) => ({ url: `/song/${id}`, method: 'PUT', body: changes }),
      invalidatesTags: ['Song', 'Artist', 'Album'],
    }),
    deleteSong: build.mutation<MessageResponse, string>({
      query: (id) => ({ url: `/song/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Song', 'Artist', 'Album', 'Playlist', 'Profile'],
    }),
  }),
});

export const {
  useGetSongsQuery,
  useGetAllSongsQuery,
  useGetTopSongsQuery,
  useGetNewSongsQuery,
  useCreateSongMutation,
  useUpdateSongMutation,
  useDeleteSongMutation,
} = songsApi;
