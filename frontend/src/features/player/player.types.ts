export interface Track {
  songId: string;
  title: string;
  artistName: string;
  coverImage: string;
  duration: number;
}

export type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PlaybackProgress {
  currentTime: number;
  duration: number;
}
