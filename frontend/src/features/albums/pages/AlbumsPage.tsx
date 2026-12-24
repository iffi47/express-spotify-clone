import { BrowsePage } from '@/components/common/BrowsePage';
import { PAGE_SIZE } from '@/constants/config';
import { useListParams } from '@/hooks/useListParams';
import { useGetAlbumsQuery } from '../api/albumsApi';
import { AlbumCards } from '../components/AlbumCards';
import { useAlbumGenres } from '../hooks/useAlbumOptions';

const AlbumsPage = () => {
  const list = useListParams();
  const { search, genre, page } = list;
  const query = useGetAlbumsQuery({ search, genre, page, limit: PAGE_SIZE });

  return (
    <BrowsePage
      title="Albums"
      searchLabel="Search albums"
      list={list}
      genres={useAlbumGenres()}
      query={query}
      skeleton="cards"
      emptyTitle="No albums have been added yet"
    >
      {(albums) => <AlbumCards albums={albums} />}
    </BrowsePage>
  );
};

export default AlbumsPage;
