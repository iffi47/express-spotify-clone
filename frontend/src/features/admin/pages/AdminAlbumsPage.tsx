import SongsIcon from '@mui/icons-material/QueueMusic';
import IconButton from '@mui/material/IconButton';
import { useState } from 'react';
import { ExplicitBadge } from '@/components/common/ExplicitBadge';
import type { Column } from '@/components/tables/DataTable';
import { TABLE_PAGE_SIZE } from '@/constants/config';
import { paths } from '@/constants/paths';
import type { Album } from '@/features/albums/albums.types';
import { useDeleteAlbumMutation, useGetAlbumsQuery } from '@/features/albums/api/albumsApi';
import { useListParams } from '@/hooks/useListParams';
import { formatDate } from '@/utils/format';
import { AdminResource } from '../components/AdminResource';
import { AlbumFormDialog } from '../components/AlbumFormDialog';
import { AlbumSongsDialog } from '../components/AlbumSongsDialog';
import { NameCell } from '../components/NameCell';

const columns: Column<Album>[] = [
  {
    header: 'Title',
    render: (album) => (
      <NameCell
        name={album.title}
        image={album.coverImage}
        href={paths.album(album._id)}
        badge={album.isExplicit && <ExplicitBadge />}
      />
    ),
  },
  { header: 'Artist', render: (album) => album.artist?.name },
  { header: 'Genre', isWideOnly: true, render: (album) => album.genre },
  { header: 'Released', isWideOnly: true, render: (album) => formatDate(album.releaseDate) },
];

const AdminAlbumsPage = () => {
  const list = useListParams();
  const query = useGetAlbumsQuery({ search: list.search, page: list.page, limit: TABLE_PAGE_SIZE });
  const [deleteAlbum] = useDeleteAlbumMutation();
  const [openAlbum, setOpenAlbum] = useState<Album | null>(null);

  return (
    <>
      <AdminResource
        title="Albums"
        noun="album"
        list={list}
        query={query}
        columns={columns}
        getName={(album) => album.title}
        deleteWarning="The songs on it stay available, without an album. This can't be undone."
        onDelete={(album) => deleteAlbum(album._id).unwrap()}
        renderForm={(album, close) => <AlbumFormDialog album={album} onClose={close} />}
        renderExtraActions={(album) => (
          <IconButton
            aria-label={`Manage songs on ${album.title}`}
            onClick={() => setOpenAlbum(album)}
          >
            <SongsIcon fontSize="small" />
          </IconButton>
        )}
      />
      {openAlbum && <AlbumSongsDialog album={openAlbum} onClose={() => setOpenAlbum(null)} />}
    </>
  );
};

export default AdminAlbumsPage;
