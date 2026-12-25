import type { AlbumRef, ArtistRef } from '@/types/common';

export interface Profile {
  _id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  profilePicture: string;
  createdAt?: string;
  /** Look songs up by id: liking a song updates this list with ids only. */
  likedSongs: { _id: string }[];
  likedAlbums: AlbumRef[];
  followedArtists: ArtistRef[];
  followedPlaylists: { _id: string; name: string; coverImage?: string }[];
}
