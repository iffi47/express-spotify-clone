import type { PlayControl } from '../MediaCard/MediaCard.types';

export interface SongCardProps {
  id: string;
  title: string;
  artistName: string;
  image?: string;
  isExplicit?: boolean;
  play: PlayControl;
}
