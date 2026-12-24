import type { AlbumRef, ArtistRef } from '@/types/common';

export interface Profile {
  _id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  profilePicture: string;
  createdAt?: string;
  likedSongs: { _id: string; title: string; duration: number }[];
  likedAlbums: AlbumRef[];
  followedArtists: ArtistRef[];
  followedPlaylists: { _id: string; name: string; coverImage?: string }[];
}
