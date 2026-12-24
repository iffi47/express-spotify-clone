import type { ReactNode } from 'react';
import { SongList } from '@/components/common/SongList/SongList';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { songCover } from '../songCover';
import type { Song } from '../songs.types';
import { LikeButton } from './LikeButton';
import { SongMenu } from './SongMenu';

interface PlayableSongListProps {
  songs: Song[];
  label: string;
  renderExtraAction?: (song: Song) => ReactNode;
}

/** The song list wired to the player, likes and playlists. */
export const PlayableSongList = ({ songs, label, renderExtraAction }: PlayableSongListProps) => {
  const { activeSongId, isPlaying, toggleAt } = useSongPlayback(songs);
  return (
    <SongList
      songs={songs}
      label={label}
      getImage={songCover}
      activeSongId={activeSongId}
      isPlaying={isPlaying}
      onPlay={toggleAt}
      renderActions={(song) => (
        <>
          <LikeButton songId={song._id} title={song.title} />
          {renderExtraAction?.(song)}
          <SongMenu song={song} />
        </>
      )}
    />
  );
};
