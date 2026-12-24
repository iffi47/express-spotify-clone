import { SongCard } from '@/components/cards/SongCard/SongCard';
import { CardGrid } from '@/components/common/CardGrid';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { songCover } from '../songCover';
import type { Song } from '../songs.types';

export const SongCards = ({ songs }: { songs: Song[] }) => {
  const { activeSongId, isPlaying, toggleAt } = useSongPlayback(songs);
  return (
    <CardGrid>
      {songs.map((song, index) => (
        <SongCard
          key={song._id}
          id={song._id}
          title={song.title}
          artistName={song.artist?.name ?? 'Unknown artist'}
          image={songCover(song)}
          isExplicit={song.isExplicit}
          play={{
            isPlaying: isPlaying && song._id === activeSongId,
            onToggle: () => toggleAt(index),
          }}
        />
      ))}
    </CardGrid>
  );
};
