import type { ReactNode } from 'react';

export interface PlayControl {
  isPlaying: boolean;
  onToggle: () => void;
}

export interface MediaCardProps {
  title: string;
  subtitle?: ReactNode;
  image?: string;
  href: string;
  isRound?: boolean;
  badge?: ReactNode;
  play?: PlayControl;
}
