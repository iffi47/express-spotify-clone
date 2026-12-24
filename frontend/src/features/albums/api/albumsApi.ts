import { baseApi } from '@/api/baseApi';
import { NO_LIMIT } from '@/constants/config';
import type { ListArgs, MessageResponse, Page } from '@/types/common';
import { listParams, matchesGenre, paginate, toPage } from '@/utils/lists';
import type { Album, AlbumDetails } from '../albums.types';

interface AlbumListResponse {
  albums: Album[];
  totalAlbums: number;
}

export const albumsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // The backend reads `genre` but then discards it, so it is applied here.
    // Its `search` only covers descriptions; `title` is what people look for.
    getAlbums: build.query<Page<Album>, ListArgs>({
      query: (args) => ({ url: '/album', params: listParams(args, 'title', Boolean(args.genre)) }),
      transformResponse: ({ albums, totalAlbums }: AlbumListResponse, _, args) =>
        args.genre
          ? paginate(
              albums.filter((album) => matchesGenre(album.genre, args.genre!)),
              args,
            )
          : toPage(albums, args.page, args.limit, totalAlbums),
      providesTags: ['Album'],
    }),
    getAllAlbums: build.query<Album[], void>({
      query: () => ({ url: '/album', params: { page: 1, limit: NO_LIMIT } }),
      transformResponse: ({ albums }: AlbumListResponse) => albums,
      providesTags: ['Album'],
    }),
    getAlbum: build.query<AlbumDetails, string>({
      query: (id) => `/album/${id}`,
      providesTags: ['Album'],
    }),
    createAlbum: build.mutation<unknown, FormData>({
      query: (body) => ({ url: '/album', method: 'POST', body }),
      invalidatesTags: ['Album', 'Artist'],
    }),
    updateAlbum: build.mutation<unknown, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/album/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Album', 'Song'],
    }),
    deleteAlbum: build.mutation<MessageResponse, string>({
      query: (id) => ({ url: `/album/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Album', 'Artist', 'Song'],
    }),
  }),
});

export const {
  useGetAlbumsQuery,
  useGetAllAlbumsQuery,
  useGetAlbumQuery,
  useCreateAlbumMutation,
  useUpdateAlbumMutation,
  useDeleteAlbumMutation,
} = albumsApi;
