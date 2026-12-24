import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { Section } from '@/components/common/Section';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { DataTable } from '@/components/tables/DataTable';
import { paths } from '@/constants/paths';
import { useGetAlbumsQuery } from '@/features/albums/api/albumsApi';
import { useGetArtistsQuery } from '@/features/artists/api/artistsApi';
import { useGetSongsQuery, useGetTopSongsQuery } from '@/features/songs/api/songsApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatCount } from '@/utils/format';

const COUNT_ONLY = { page: 1, limit: 1 };
const CHART_SIZE = 10;

const AdminOverviewPage = () => {
  useDocumentTitle('Admin');
  const songs = useGetSongsQuery(COUNT_ONLY);
  const artists = useGetArtistsQuery(COUNT_ONLY);
  const albums = useGetAlbumsQuery(COUNT_ONLY);
  const topSongs = useGetTopSongsQuery(CHART_SIZE);

  const totals = [
    { query: songs, noun: 'song', to: paths.adminSongs },
    { query: artists, noun: 'artist', to: paths.adminArtists },
    { query: albums, noun: 'album', to: paths.adminAlbums },
  ];
  const error = songs.error ?? artists.error ?? albums.error ?? topSongs.error;

  return (
    <>
      <PageHeader title="Catalogue" />
      {error && <ErrorState error={error} />}
      {!error && topSongs.isLoading && <LoadingSpinner />}
      <Typography sx={{ mb: 5, fontSize: '1.125rem', display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {totals.map(
          ({ query, noun, to }) =>
            query.data && (
              <Link key={noun} component={RouterLink} to={to}>
                {formatCount(query.data.totalItems, noun)}
              </Link>
            ),
        )}
      </Typography>
      {topSongs.data && topSongs.data.length > 0 && (
        <Section title="Most played songs">
          <DataTable
            label="Most played songs"
            rows={topSongs.data}
            columns={[
              { header: 'Title', render: (song) => song.title },
              { header: 'Artist', render: (song) => song.artist?.name },
              { header: 'Plays', align: 'right', render: (song) => song.plays },
              { header: 'Likes', align: 'right', render: (song) => song.likes },
            ]}
          />
        </Section>
      )}
    </>
  );
};

export default AdminOverviewPage;
