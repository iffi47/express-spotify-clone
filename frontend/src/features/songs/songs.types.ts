import type { AlbumRef, ArtistRef } from '@/types/common';

export interface Song {
  _id: string;
  title: string;
  artist: ArtistRef | null;
  /** The backend stores null, or a list, depending on how the song was created. */
  album: AlbumRef[] | null;
  duration: number;
  coverImage: string;
  audioUrl: string;
  releasedDate?: string;
  genre: string[];
  plays: number;
  likes: number;
  isExplicit: boolean;
  featuredArtists: ArtistRef[];
  /** Not stored by the current backend, so usually absent. */
  lyrics?: string;
}

export interface SongUpdate {
  title?: string;
  artist?: string;
  album?: string[];
  genre?: string[];
  isExplicit?: boolean;
  /** JSON-encoded list of artist ids: the backend runs JSON.parse on it. */
  featuredArtist?: string;
}
