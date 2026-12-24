import type { Song } from './songs.types';

/** Falls back to the album cover, since a song's own cover is optional. */
export const songCover = (song: Pick<Song, 'coverImage' | 'album'>) =>
  song.coverImage || song.album?.find((album) => album?.coverImage)?.coverImage || '';
