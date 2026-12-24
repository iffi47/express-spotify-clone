import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Link as RouterLink, useSearchParams } from 'react-router';
import { browseItems } from '@/components/navigation/navItems';
import Box from '@mui/material/Box';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchBar } from '@/components/common/SearchBar/SearchBar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SHELF_SIZE } from '@/constants/config';
import { paths } from '@/constants/paths';
import { useGetAlbumsQuery } from '@/features/albums/api/albumsApi';
import { AlbumCards } from '@/features/albums/components/AlbumCards';
import { useGetArtistsQuery } from '@/features/artists/api/artistsApi';
import { ArtistCards } from '@/features/artists/components/ArtistCards';
import { Shelf } from '@/components/common/Shelf';
import { useGetPlaylistsQuery } from '@/features/playlists/api/playlistsApi';
import { PlaylistCards } from '@/features/playlists/components/PlaylistCards';
import { useGetSongsQuery } from '@/features/songs/api/songsApi';
import { PlayableSongList } from '@/features/songs/components/PlayableSongList';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const SearchResults = ({ text }: { text: string }) => {
  const args = { search: text, page: 1, limit: SHELF_SIZE };
  const songs = useGetSongsQuery(args);
  const artists = useGetArtistsQuery(args);
  const albums = useGetAlbumsQuery(args);
  const playlists = useGetPlaylistsQuery(args);

  const results = [songs, artists, albums, playlists];
  const hasNoMatches = results.every(({ currentData }) => currentData?.items.length === 0);
  if (hasNoMatches) {
    return (
      <EmptyState
        title={`No matches for “${text}”`}
        hint="Check the spelling or try fewer words."
      />
    );
  }

  const state = (query: (typeof results)[number]) => ({
    isLoading: query.isFetching && !query.currentData,
    error: query.currentData ? undefined : query.error,
    onRetry: () => void query.refetch(),
  });
  const more = (path: string) => `${path}?${new URLSearchParams({ search: text })}`;

  return (
    <>
      <Shelf
        title="Songs"
        moreHref={more(paths.songs)}
        items={songs.currentData?.items}
        {...state(songs)}
      >
        {(items) => <PlayableSongList songs={items} label="Matching songs" />}
      </Shelf>
      <Shelf
        title="Artists"
        moreHref={more(paths.artists)}
        items={artists.currentData?.items}
        isRound
        {...state(artists)}
      >
        {(items) => <ArtistCards artists={items} />}
      </Shelf>
      <Shelf
        title="Albums"
        moreHref={more(paths.albums)}
        items={albums.currentData?.items}
        {...state(albums)}
      >
        {(items) => <AlbumCards albums={items} />}
      </Shelf>
      <Shelf
        title="Playlists"
        moreHref={more(paths.playlists)}
        items={playlists.currentData?.items}
        {...state(playlists)}
      >
        {(items) => <PlaylistCards playlists={items} />}
      </Shelf>
    </>
  );
};

const SearchPage = () => {
  useDocumentTitle('Search');
  const [params, setParams] = useSearchParams();
  const text = params.get('q') ?? '';

  return (
    <>
      <PageHeader title="Search" />
      {/* Wider screens search from the header. */}
      <Box sx={{ display: { md: 'none' }, mb: 3 }}>
        <SearchBar
          label="Songs, artists, albums, playlists"
          value={text}
          onSearch={(q) => setParams(q ? { q } : {}, { replace: true })}
        />
      </Box>
      {text ? (
        <SearchResults text={text} />
      ) : (
        <EmptyState
          title="What do you want to hear?"
          hint="Search above, or browse everything."
          action={
            <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', mt: 1 }}>
              {browseItems
                .filter((item) => !item.isExact)
                .map(({ label, to }) => (
                  <Button key={to} component={RouterLink} to={to} variant="outlined">
                    {label}
                  </Button>
                ))}
            </Stack>
          }
        />
      )}
    </>
  );
};

export default SearchPage;
