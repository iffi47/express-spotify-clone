import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import type { Column } from '@/components/tables/DataTable';
import { TABLE_PAGE_SIZE } from '@/constants/config';
import { paths } from '@/constants/paths';
import { useDeleteArtistMutation, useGetArtistsQuery } from '@/features/artists/api/artistsApi';
import type { Artist } from '@/features/artists/artists.types';
import { useListParams } from '@/hooks/useListParams';
import { AdminResource } from '../components/AdminResource';
import { ArtistFormDialog } from '../components/ArtistFormDialog';
import { NameCell } from '../components/NameCell';

const columns: Column<Artist>[] = [
  {
    header: 'Name',
    render: (artist) => (
      <NameCell
        name={artist.name}
        image={artist.image}
        href={paths.artist(artist._id)}
        isRound
        badge={artist.isVerified && <VerifiedBadge />}
      />
    ),
  },
  { header: 'Genres', isWideOnly: true, render: (artist) => artist.genres.join(', ') },
  { header: 'Followers', align: 'right', render: (artist) => artist.followers },
];

const AdminArtistsPage = () => {
  const list = useListParams();
  const query = useGetArtistsQuery({
    search: list.search,
    page: list.page,
    limit: TABLE_PAGE_SIZE,
  });
  const [deleteArtist] = useDeleteArtistMutation();

  return (
    <AdminResource
      title="Artists"
      noun="artist"
      list={list}
      query={query}
      columns={columns}
      getName={(artist) => artist.name}
      deleteWarning="This also deletes every song and album by this artist. It can't be undone."
      onDelete={(artist) => deleteArtist(artist._id).unwrap()}
      renderForm={(artist, close) => <ArtistFormDialog artist={artist} onClose={close} />}
    />
  );
};

export default AdminArtistsPage;
