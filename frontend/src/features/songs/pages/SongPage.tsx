import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { Link as RouterLink, useParams } from 'react-router';
import { DetailHeader } from '@/components/common/DetailHeader';
import { ExplicitBadge } from '@/components/common/ExplicitBadge';
import { PlayButton } from '@/components/common/PlayButton';
import { Section } from '@/components/common/Section';
import { VinylSleeve } from '@/components/common/VinylSleeve/VinylSleeve';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { QueryState } from '@/components/feedback/QueryState';
import { paths } from '@/constants/paths';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatCount, formatDuration } from '@/utils/format';
import { LikeButton } from '../components/LikeButton';
import { SongMenu } from '../components/SongMenu';
import { useSongsByIds } from '../hooks/useSongLookup';
import { songCover } from '../songCover';
import type { Song } from '../songs.types';

const SongDetails = ({ song }: { song: Song }) => {
  const { isListPlaying, toggleList } = useSongPlayback(useMemo(() => [song], [song]));
  const albums = song.album?.filter(Boolean) ?? [];
  useDocumentTitle(song.title);

  return (
    <>
      <DetailHeader
        title={song.title}
        badge={song.isExplicit && <ExplicitBadge />}
        artwork={
          <VinylSleeve
            src={songCover(song)}
            size="clamp(180px, 24vw, 280px)"
            isSpinning={isListPlaying}
          />
        }
        meta={
          <>
            {song.artist && (
              <Link component={RouterLink} to={paths.artist(song.artist._id)} color="text.primary">
                {song.artist.name}
              </Link>
            )}
            <span>{formatDuration(song.duration)}</span>
            <span>{formatCount(song.plays, 'play')}</span>
            <span>{formatCount(song.likes, 'like')}</span>
            {song.genre.length > 0 && <span>{song.genre.join(', ')}</span>}
          </>
        }
        actions={
          <>
            <PlayButton
              label={song.title}
              size="large"
              isPlaying={isListPlaying}
              onToggle={toggleList}
            />
            <LikeButton songId={song._id} title={song.title} />
            <SongMenu song={song} />
          </>
        }
      />
      {albums.length > 0 && (
        <Section title={albums.length === 1 ? 'Album' : 'Albums'}>
          {albums.map((album) => (
            <Link
              key={album._id}
              component={RouterLink}
              to={paths.album(album._id)}
              sx={{ display: 'block' }}
            >
              {album.title}
            </Link>
          ))}
        </Section>
      )}
      {song.featuredArtists.length > 0 && (
        <Section title="Featured artists">
          {song.featuredArtists.map((artist) => (
            <Link
              key={artist._id}
              component={RouterLink}
              to={paths.artist(artist._id)}
              sx={{ display: 'block' }}
            >
              {artist.name}
            </Link>
          ))}
        </Section>
      )}
      {song.lyrics && (
        <Section title="Lyrics">
          <Typography sx={{ whiteSpace: 'pre-line', maxWidth: '60ch' }}>{song.lyrics}</Typography>
        </Section>
      )}
    </>
  );
};

const SongPage = () => {
  const { songId = '' } = useParams();
  // Read from the full list: opening the song's own endpoint would count a play.
  const { songs, isLoading, error, refetch } = useSongsByIds(useMemo(() => [songId], [songId]));

  return (
    <QueryState
      isLoading={isLoading}
      error={error}
      onRetry={refetch}
      isEmpty={songs.length === 0}
      loading={<LoadingSpinner />}
      empty={<EmptyState title="Song not found" hint="It may have been removed." />}
    >
      {songs[0] && <SongDetails song={songs[0]} />}
    </QueryState>
  );
};

export default SongPage;
