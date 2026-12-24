import type { UserRef } from '@/types/common';

export interface Playlist {
  _id: string;
  name: string;
  description?: string;
  creator: UserRef | null;
  songs: string[];
  isPublic: boolean;
  followers: number;
  coverImage: string;
  collaborators: UserRef[];
}

/** `/playlist/user/me` returns collaborators as bare ids. */
export type OwnPlaylist = Omit<Playlist, 'collaborators'> & { collaborators: string[] };
