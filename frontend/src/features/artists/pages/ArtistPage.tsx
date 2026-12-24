import { useParams } from 'react-router';
import { Artwork } from '@/components/common/Artwork/Artwork';
import { DetailHeader } from '@/components/common/DetailHeader';
import { PlayButton } from '@/components/common/PlayButton';
import { Section } from '@/components/common/Section';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { AlbumCards } from '@/features/albums/components/AlbumCards';
import { useArtistAlbums } from '@/features/albums/hooks/useAlbumLists';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { PlayableSongList } from '@/features/songs/components/PlayableSongList';
import { useSongsByIds } from '@/features/songs/hooks/useSongLookup';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatCount } from '@/utils/format';
import {
  useGetAllArtistsQuery,
  useGetArtistQuery,
  useGetArtistTopSongIdsQuery,
} from '../api/artistsApi';
import type { ArtistDetails } from '../artists.types';
import { FollowArtistButton } from '../components/FollowArtistButton';

const ArtistView = ({ artist }: { artist: ArtistDetails }) => {
  const topSongs = useGetArtistTopSongIdsQuery(artist._id);
  const lookup = useSongsByIds(topSongs.currentData);
  const albums = useArtistAlbums(artist._id);
  const { isListPlaying, toggleList } = useSongPlayback(lookup.songs);
  // Verification only appears in the list endpoint.
  const { isVerified } = useGetAllArtistsQuery(undefined, {
    selectFromResult: ({ data }) => ({
      isVerified: data?.find(({ _id }) => _id === artist._id)?.isVerified,
    }),
  });
  useDocumentTitle(artist.name);

  return (
    <>
      <DetailHeader
        title={artist.name}
        badge={isVerified && <VerifiedBadge />}
        artwork={
          <Artwork
            src={artist.image}
            isRound
            sx={{ width: { xs: 160, md: 'clamp(180px, 20vw, 240px)' } }}
          />
        }
        meta={
          <>
            <span>{formatCount(artist.followers, 'follower')}</span>
            {artist.genres.length > 0 && <span>{artist.genres.join(', ')}</span>}
          </>
        }
        description={artist.bio}
        actions={
          <>
            {lookup.songs.length > 0 && (
              <PlayButton
                label={artist.name}
                size="large"
                isPlaying={isListPlaying}
                onToggle={toggleList}
              />
            )}
            <FollowArtistButton artistId={artist._id} />
          </>
        }
      />
      <Section title="Songs, most played first">
        <QueryState
          isLoading={topSongs.isLoading || lookup.isLoading}
          error={topSongs.error ?? lookup.error}
          onRetry={() => {
            void topSongs.refetch();
            void lookup.refetch();
          }}
          isEmpty={lookup.songs.length === 0}
          loading={<SkeletonLoader variant="rows" count={4} />}
          empty={<EmptyState title="No songs yet" />}
        >
          <PlayableSongList songs={lookup.songs} label={`Songs by ${artist.name}`} />
        </QueryState>
      </Section>
      {albums.albums.length > 0 && (
        <Section title="Albums">
          <AlbumCards albums={albums.albums} caption="year" />
        </Section>
      )}
    </>
  );
};

const ArtistPage = () => {
  const { artistId = '' } = useParams();
  const { currentData, isFetching, error, refetch } = useGetArtistQuery(artistId);

  return (
    <QueryState
      isLoading={isFetching && !currentData}
      error={currentData ? undefined : error}
      onRetry={refetch}
      loading={<LoadingSpinner />}
    >
      {currentData && <ArtistView key={currentData._id} artist={currentData} />}
    </QueryState>
  );
};

export default ArtistPage;
