import Link from '@mui/material/Link';
import { Link as RouterLink, useParams } from 'react-router';
import { DetailHeader } from '@/components/common/DetailHeader';
import { PlayButton } from '@/components/common/PlayButton';
import { VinylSleeve } from '@/components/common/VinylSleeve/VinylSleeve';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { paths } from '@/constants/paths';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { PlayableSongList } from '@/features/songs/components/PlayableSongList';
import { useAlbumSongs } from '@/features/songs/hooks/useSongLookup';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatCount, formatDate } from '@/utils/format';
import type { AlbumDetails } from '../albums.types';
import { useGetAlbumQuery } from '../api/albumsApi';

const AlbumView = ({ album }: { album: AlbumDetails }) => {
  const { songs, isLoading, error, refetch } = useAlbumSongs(album._id);
  const { isListPlaying, toggleList } = useSongPlayback(songs);
  useDocumentTitle(album.title);

  return (
    <>
      <DetailHeader
        title={album.title}
        artwork={
          <VinylSleeve
            src={album.coverImage}
            size="clamp(180px, 22vw, 260px)"
            isSpinning={isListPlaying}
          />
        }
        meta={
          <>
            {album.artist && (
              <Link component={RouterLink} to={paths.artist(album.artist._id)} color="text.primary">
                {album.artist.name}
              </Link>
            )}
            {album.releaseDate && <span>{formatDate(album.releaseDate)}</span>}
            {album.genre && <span>{album.genre}</span>}
            <span>{formatCount(songs.length, 'song')}</span>
          </>
        }
        description={album.description}
        actions={
          songs.length > 0 && (
            <PlayButton
              label={album.title}
              size="large"
              isPlaying={isListPlaying}
              onToggle={toggleList}
            />
          )
        }
      />
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={songs.length === 0}
        loading={<SkeletonLoader variant="rows" />}
        empty={<EmptyState title="No songs on this album yet" />}
      >
        <PlayableSongList songs={songs} label={`Songs on ${album.title}`} />
      </QueryState>
    </>
  );
};

const AlbumPage = () => {
  const { albumId = '' } = useParams();
  const { currentData, isFetching, error, refetch } = useGetAlbumQuery(albumId);

  return (
    <QueryState
      isLoading={isFetching && !currentData}
      error={currentData ? undefined : error}
      onRetry={refetch}
      loading={<LoadingSpinner />}
    >
      {currentData && <AlbumView key={currentData._id} album={currentData} />}
    </QueryState>
  );
};

export default AlbumPage;
