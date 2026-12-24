import type { ArtistRef } from '@/types/common';

export interface Album {
  _id: string;
  title: string;
  artist: ArtistRef | null;
  releaseDate?: string;
  coverImage: string;
  genre?: string;
  likes: number;
  description?: string;
  isExplicit: boolean;
}

/** The detail endpoint leaves out `isExplicit`. */
export type AlbumDetails = Omit<Album, 'isExplicit'>;
