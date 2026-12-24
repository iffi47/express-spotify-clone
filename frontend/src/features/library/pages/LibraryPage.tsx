import Button from '@mui/material/Button';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { Section } from '@/components/common/Section';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { SHELF_SIZE } from '@/constants/config';
import { paths } from '@/constants/paths';
import { ArtistCards } from '@/features/artists/components/ArtistCards';
import { useSession } from '@/features/auth/hooks/useSession';
import { useGetMyPlaylistsQuery } from '@/features/playlists/api/playlistsApi';
import { NewPlaylistButton } from '@/features/playlists/components/NewPlaylistButton';
import { PlaylistCards } from '@/features/playlists/components/PlaylistCards';
import { PlayableSongList } from '@/features/songs/components/PlayableSongList';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLikedSongs } from '../hooks/useLikedSongs';

const BrowseLink = ({ to, label }: { to: string; label: string }) => (
  <Button component={RouterLink} to={to} variant="outlined">
    {label}
  </Button>
);

const LibraryPage = () => {
  useDocumentTitle('Your library');
  const { user, error, refetch } = useSession();
  const playlists = useGetMyPlaylistsQuery();
  const liked = useLikedSongs();
  const recentlyLiked = useMemo(() => liked.songs.slice(0, SHELF_SIZE), [liked.songs]);
  const profileState = { isLoading: !user && !error, error: user ? undefined : error };

  return (
    <>
      <PageHeader title="Your library" actions={<NewPlaylistButton />} />
      <Section title="Your playlists">
        <QueryState
          isLoading={playlists.isLoading}
          error={playlists.error}
          onRetry={playlists.refetch}
          isEmpty={playlists.data?.length === 0}
          loading={<SkeletonLoader variant="cards" />}
          empty={
            <EmptyState title="No playlists yet" hint="Create one, then add songs from any list." />
          }
        >
          <PlaylistCards playlists={playlists.data ?? []} />
        </QueryState>
      </Section>
      <Section title="Liked songs" moreHref={paths.likedSongs}>
        <QueryState
          isLoading={liked.isLoading}
          error={liked.error}
          onRetry={liked.refetch}
          isEmpty={liked.songs.length === 0}
          loading={<SkeletonLoader variant="rows" count={3} />}
          empty={
            <EmptyState
              title="No liked songs yet"
              action={<BrowseLink to={paths.songs} label="Browse songs" />}
            />
          }
        >
          <PlayableSongList songs={recentlyLiked} label="Recently liked songs" />
        </QueryState>
      </Section>
      <Section title="Artists you follow">
        <QueryState
          {...profileState}
          onRetry={refetch}
          isEmpty={user?.followedArtists.length === 0}
          loading={<SkeletonLoader variant="cards" isRound />}
          empty={
            <EmptyState
              title="You don't follow any artists yet"
              action={<BrowseLink to={paths.artists} label="Browse artists" />}
            />
          }
        >
          <ArtistCards artists={user?.followedArtists ?? []} />
        </QueryState>
      </Section>
      <Section title="Playlists you follow">
        <QueryState
          {...profileState}
          onRetry={refetch}
          isEmpty={user?.followedPlaylists.length === 0}
          loading={<SkeletonLoader variant="cards" />}
          empty={
            <EmptyState
              title="You don't follow any playlists yet"
              action={<BrowseLink to={paths.playlists} label="Browse playlists" />}
            />
          }
        >
          {/* The profile only holds the creator's id, so there is no name to show. */}
          <PlaylistCards
            playlists={(user?.followedPlaylists ?? []).map(({ _id, name, coverImage }) => ({
              _id,
              name,
              coverImage,
            }))}
          />
        </QueryState>
      </Section>
    </>
  );
};

export default LibraryPage;
