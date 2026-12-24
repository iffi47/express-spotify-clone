import { EmptyState } from '@/components/feedback/EmptyState';
import { SHELF_SIZE } from '@/constants/config';
import { paths } from '@/constants/paths';
import { AlbumCards } from '@/features/albums/components/AlbumCards';
import { useNewAlbums } from '@/features/albums/hooks/useAlbumLists';
import { useGetTopArtistsQuery } from '@/features/artists/api/artistsApi';
import { ArtistCards } from '@/features/artists/components/ArtistCards';
import { useGetFeaturedPlaylistsQuery } from '@/features/playlists/api/playlistsApi';
import { PlaylistCards } from '@/features/playlists/components/PlaylistCards';
import { useGetNewSongsQuery, useGetTopSongsQuery } from '@/features/songs/api/songsApi';
import { SongCards } from '@/features/songs/components/SongCards';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Shelf } from '@/components/common/Shelf';
import { TopSongHero } from '../components/TopSongHero';

const HomePage = () => {
  useDocumentTitle(undefined);
  const topSongs = useGetTopSongsQuery(SHELF_SIZE);
  const newSongs = useGetNewSongsQuery(SHELF_SIZE);
  const topArtists = useGetTopArtistsQuery(SHELF_SIZE);
  const newAlbums = useNewAlbums(SHELF_SIZE);
  const playlists = useGetFeaturedPlaylistsQuery(SHELF_SIZE);

  const isCatalogueEmpty =
    topSongs.data?.length === 0 &&
    topArtists.data?.length === 0 &&
    playlists.data?.length === 0 &&
    !newAlbums.isLoading &&
    newAlbums.albums.length === 0;

  if (isCatalogueEmpty) {
    return (
      <EmptyState
        title="There's no music here yet"
        hint="An admin can add artists, albums and songs from the admin area."
      />
    );
  }

  return (
    <>
      {topSongs.data && <TopSongHero songs={topSongs.data} />}
      <Shelf
        title="Top songs"
        moreHref={paths.songs}
        items={topSongs.data}
        isLoading={topSongs.isLoading}
        error={topSongs.error}
        onRetry={topSongs.refetch}
      >
        {(songs) => <SongCards songs={songs} />}
      </Shelf>
      <Shelf
        title="Just added"
        moreHref={paths.songs}
        items={newSongs.data}
        isLoading={newSongs.isLoading}
        error={newSongs.error}
        onRetry={newSongs.refetch}
      >
        {(songs) => <SongCards songs={songs} />}
      </Shelf>
      <Shelf
        title="Most followed artists"
        moreHref={paths.artists}
        items={topArtists.data}
        isLoading={topArtists.isLoading}
        error={topArtists.error}
        onRetry={topArtists.refetch}
        isRound
      >
        {(artists) => <ArtistCards artists={artists} />}
      </Shelf>
      <Shelf
        title="New albums"
        moreHref={paths.albums}
        items={newAlbums.albums}
        isLoading={newAlbums.isLoading}
        error={newAlbums.error}
        onRetry={newAlbums.refetch}
      >
        {(albums) => <AlbumCards albums={albums} />}
      </Shelf>
      <Shelf
        title="Featured playlists"
        moreHref={paths.playlists}
        items={playlists.data}
        isLoading={playlists.isLoading}
        error={playlists.error}
        onRetry={playlists.refetch}
      >
        {(items) => <PlaylistCards playlists={items} />}
      </Shelf>
    </>
  );
};

export default HomePage;
