import { ExplicitBadge } from '@/components/common/ExplicitBadge';
import type { Column } from '@/components/tables/DataTable';
import { TABLE_PAGE_SIZE } from '@/constants/config';
import { paths } from '@/constants/paths';
import { useDeleteSongMutation, useGetSongsQuery } from '@/features/songs/api/songsApi';
import { songCover } from '@/features/songs/songCover';
import type { Song } from '@/features/songs/songs.types';
import { useListParams } from '@/hooks/useListParams';
import { formatDuration } from '@/utils/format';
import { AdminResource } from '../components/AdminResource';
import { NameCell } from '../components/NameCell';
import { SongFormDialog } from '../components/SongFormDialog';

const columns: Column<Song>[] = [
  {
    header: 'Title',
    render: (song) => (
      <NameCell
        name={song.title}
        image={songCover(song)}
        href={paths.song(song._id)}
        badge={song.isExplicit && <ExplicitBadge />}
      />
    ),
  },
  { header: 'Artist', render: (song) => song.artist?.name },
  {
    header: 'Album',
    isWideOnly: true,
    render: (song) =>
      song.album
        ?.map((album) => album?.title)
        .filter(Boolean)
        .join(', '),
  },
  { header: 'Genre', isWideOnly: true, render: (song) => song.genre.join(', ') },
  {
    header: 'Length',
    isWideOnly: true,
    align: 'right',
    render: (song) => formatDuration(song.duration),
  },
  { header: 'Plays', isWideOnly: true, align: 'right', render: (song) => song.plays },
];

const AdminSongsPage = () => {
  const list = useListParams();
  const query = useGetSongsQuery({ search: list.search, page: list.page, limit: TABLE_PAGE_SIZE });
  const [deleteSong] = useDeleteSongMutation();

  return (
    <AdminResource
      title="Songs"
      noun="song"
      addLabel="Upload song"
      list={list}
      query={query}
      columns={columns}
      getName={(song) => song.title}
      deleteWarning="The song disappears from its artist, albums and every playlist. This can't be undone."
      onDelete={(song) => deleteSong(song._id).unwrap()}
      renderForm={(song, close) => <SongFormDialog song={song} onClose={close} />}
    />
  );
};

export default AdminSongsPage;
