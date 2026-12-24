import type { Song } from '@/features/songs/songs.types';
import type { Profile } from '@/features/profile/profile.types';

/** Shapes copied from real backend responses. */
export const makeSong = (id: string, overrides: Partial<Song> = {}): Song => ({
  _id: id,
  title: `Song ${id}`,
  artist: { _id: 'artist-1', name: 'Nadia Farrow', image: '' },
  album: null,
  duration: 200,
  coverImage: '',
  audioUrl: `http://localhost/audio/${id}.mp3`,
  genre: ['Soul'],
  plays: 0,
  likes: 0,
  isExplicit: false,
  featuredArtists: [],
  ...overrides,
});

export const makeProfile = (overrides: Partial<Profile> = {}): Profile => ({
  _id: 'user-1',
  name: 'Sana Malik',
  email: 'sana@example.com',
  isAdmin: false,
  profilePicture: '',
  likedSongs: [],
  likedAlbums: [],
  followedArtists: [],
  followedPlaylists: [],
  ...overrides,
});
