import { BrowsePage } from '@/components/common/BrowsePage';
import { PAGE_SIZE } from '@/constants/config';
import { useListParams } from '@/hooks/useListParams';
import { useGetPlaylistsQuery } from '../api/playlistsApi';
import { NewPlaylistButton } from '../components/NewPlaylistButton';
import { PlaylistCards } from '../components/PlaylistCards';

const PlaylistsPage = () => {
  const list = useListParams();
  const { search, page } = list;
  const query = useGetPlaylistsQuery({ search, page, limit: PAGE_SIZE });

  return (
    <BrowsePage
      title="Playlists"
      searchLabel="Search public playlists"
      list={list}
      query={query}
      skeleton="cards"
      emptyTitle="No public playlists yet"
      actions={<NewPlaylistButton />}
    >
      {(playlists) => <PlaylistCards playlists={playlists} />}
    </BrowsePage>
  );
};

export default PlaylistsPage;
