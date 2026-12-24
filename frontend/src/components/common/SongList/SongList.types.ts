import type { ReactNode } from 'react';
import type { AlbumRef, ArtistRef } from '@/types/common';

/** Only the fields a row shows, so any source of songs can fill it. */
export interface SongListItem {
  _id: string;
  title: string;
  artist: ArtistRef | null;
  album: AlbumRef[] | null;
  duration: number;
  isExplicit: boolean;
}

export interface SongListProps<T extends SongListItem> {
  songs: T[];
  label: string;
  getImage: (song: T) => string;
  activeSongId?: string;
  isPlaying: boolean;
  onPlay: (index: number) => void;
  renderActions?: (song: T) => ReactNode;
}
