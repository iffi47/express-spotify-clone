import Button from '@mui/material/Button';
import { Link as RouterLink } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { PlayButton } from '@/components/common/PlayButton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { paths } from '@/constants/paths';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { PlayableSongList } from '@/features/songs/components/PlayableSongList';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLikedSongs } from '../hooks/useLikedSongs';

const LikedSongsPage = () => {
  useDocumentTitle('Liked songs');
  const { songs, isLoading, error, refetch } = useLikedSongs();
  const { isListPlaying, toggleList } = useSongPlayback(songs);

  return (
    <>
      <PageHeader
        title="Liked songs"
        actions={
          songs.length > 0 && (
            <PlayButton label="liked songs" isPlaying={isListPlaying} onToggle={toggleList} />
          )
        }
      />
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={songs.length === 0}
        loading={<SkeletonLoader variant="rows" />}
        empty={
          <EmptyState
            title="No liked songs yet"
            hint="Tap the heart beside a song to keep it here."
            action={
              <Button component={RouterLink} to={paths.songs} variant="outlined">
                Browse songs
              </Button>
            }
          />
        }
      >
        <PlayableSongList songs={songs} label="Liked songs" />
      </QueryState>
    </>
  );
};

export default LikedSongsPage;
