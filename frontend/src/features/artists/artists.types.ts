export interface Artist {
  _id: string;
  name: string;
  bio?: string;
  image: string;
  genres: string[];
  followers: number;
  isVerified: boolean;
}

/** The detail endpoint leaves out `isVerified`. */
export type ArtistDetails = Omit<Artist, 'isVerified'>;
