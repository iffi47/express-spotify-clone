import { BrowsePage } from '@/components/common/BrowsePage';
import { PAGE_SIZE } from '@/constants/config';
import { UploadSongButton } from '@/features/admin/components/UploadSongButton';
import { useListParams } from '@/hooks/useListParams';
import { useGetSongsQuery } from '../api/songsApi';
import { PlayableSongList } from '../components/PlayableSongList';
import { useSongGenres } from '../hooks/useSongGenres';

const SongsPage = () => {
  const list = useListParams();
  const { search, genre, page } = list;
  const query = useGetSongsQuery({ search, genre, page, limit: PAGE_SIZE });

  return (
    <BrowsePage
      title="Songs"
      searchLabel="Search songs"
      list={list}
      genres={useSongGenres()}
      query={query}
      skeleton="rows"
      emptyTitle="No songs have been added yet"
      actions={<UploadSongButton />}
    >
      {(songs) => <PlayableSongList songs={songs} label="Songs" />}
    </BrowsePage>
  );
};

export default SongsPage;
