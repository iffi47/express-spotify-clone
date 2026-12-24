import { BrowsePage } from '@/components/common/BrowsePage';
import { PAGE_SIZE } from '@/constants/config';
import { useListParams } from '@/hooks/useListParams';
import { useGetArtistsQuery } from '../api/artistsApi';
import { ArtistCards } from '../components/ArtistCards';
import { useArtistGenres } from '../hooks/useArtistOptions';

const ArtistsPage = () => {
  const list = useListParams();
  const { search, genre, page } = list;
  const query = useGetArtistsQuery({ search, genre, page, limit: PAGE_SIZE });

  return (
    <BrowsePage
      title="Artists"
      searchLabel="Search artists"
      list={list}
      genres={useArtistGenres()}
      query={query}
      skeleton="cards"
      emptyTitle="No artists have been added yet"
    >
      {(artists) => <ArtistCards artists={artists} />}
    </BrowsePage>
  );
};

export default ArtistsPage;
