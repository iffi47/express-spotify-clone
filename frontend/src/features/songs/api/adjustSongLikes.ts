import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit';
import type { Song } from '../songs.types';
import { songsApi } from './songsApi';

type SongsState = Parameters<typeof songsApi.util.selectCachedArgsForQuery>[0];

/** Updates a song's like count wherever it is cached, without calling the API. */
export const adjustSongLikes =
  (songId: string, change: number): ThunkAction<void, SongsState, unknown, UnknownAction> =>
  (dispatch, getState) => {
    const { selectCachedArgsForQuery, updateQueryData } = songsApi.util;
    const adjust = (songs: Song[]) => {
      const song = songs.find(({ _id }) => _id === songId);
      if (song) song.likes += change;
    };

    selectCachedArgsForQuery(getState(), 'getSongs').forEach((args) =>
      dispatch(updateQueryData('getSongs', args, ({ items }) => adjust(items))),
    );
    (['getAllSongs', 'getTopSongs', 'getNewSongs'] as const).forEach((endpoint) =>
      selectCachedArgsForQuery(getState(), endpoint).forEach((args) =>
        dispatch(updateQueryData(endpoint, args as never, adjust)),
      ),
    );
  };
