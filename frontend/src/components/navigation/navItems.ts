import type SvgIcon from '@mui/material/SvgIcon';
import AlbumIcon from '@mui/icons-material/Album';
import FavoriteIcon from '@mui/icons-material/Favorite';
import HomeIcon from '@mui/icons-material/Home';
import LibraryIcon from '@mui/icons-material/LibraryMusic';
import MicIcon from '@mui/icons-material/Mic';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import SearchIcon from '@mui/icons-material/Search';
import { paths } from '@/constants/paths';

export interface NavItem {
  label: string;
  to: string;
  icon: typeof SvgIcon;
  /** Only highlight on an exact match, not on nested pages. */
  isExact?: boolean;
}

const home: NavItem = { label: 'Home', to: paths.home, icon: HomeIcon, isExact: true };
const library: NavItem = {
  label: 'Your library',
  to: paths.library,
  icon: LibraryIcon,
  isExact: true,
};

export const browseItems: NavItem[] = [
  home,
  { label: 'Songs', to: paths.songs, icon: MusicNoteIcon },
  { label: 'Artists', to: paths.artists, icon: MicIcon },
  { label: 'Albums', to: paths.albums, icon: AlbumIcon },
  { label: 'Playlists', to: paths.playlists, icon: QueueMusicIcon },
];

export const libraryItems: NavItem[] = [
  library,
  { label: 'Liked songs', to: paths.likedSongs, icon: FavoriteIcon },
];

export const mobileItems: NavItem[] = [
  home,
  { label: 'Search', to: paths.search, icon: SearchIcon },
  { label: 'Songs', to: paths.songs, icon: MusicNoteIcon },
  { label: 'Library', to: paths.library, icon: LibraryIcon },
];
