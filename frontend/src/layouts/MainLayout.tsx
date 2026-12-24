import Box from '@mui/material/Box';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import { SearchBar } from '@/components/common/SearchBar/SearchBar';
import { BrandLink } from '@/components/navigation/BrandLink';
import { Header } from '@/components/navigation/Header/Header';
import { browseItems, libraryItems } from '@/components/navigation/navItems';
import { Sidebar } from '@/components/navigation/Sidebar/Sidebar';
import { paths } from '@/constants/paths';
import { AccountMenu } from '@/features/auth/components/AccountMenu';

const HeaderSearch = () => {
  const navigate = useNavigate();
  const isSearchPage = useLocation().pathname === paths.search;
  const [params] = useSearchParams();

  const search = (text: string) => {
    if (!text && !isSearchPage) return;
    const query = text ? `?${new URLSearchParams({ q: text })}` : '';
    void navigate(`${paths.search}${query}`, { replace: isSearchPage });
  };

  return (
    <SearchBar
      label="Search songs, artists, albums and playlists"
      value={isSearchPage ? (params.get('q') ?? '') : ''}
      onSearch={search}
    />
  );
};

export const MainLayout = () => (
  <Box sx={{ display: 'flex', flexGrow: 1 }}>
    <Sidebar groups={[browseItems, libraryItems]} />
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
      <Header
        start={
          <>
            <Box sx={{ display: { md: 'none' } }}>
              <BrandLink />
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'block' }, maxWidth: 440 }}>
              <HeaderSearch />
            </Box>
          </>
        }
        end={<AccountMenu />}
      />
      <Box component="main" sx={{ px: { xs: 2, md: 4 }, py: { xs: 2, md: 3 }, maxWidth: 1400 }}>
        <Outlet />
      </Box>
    </Box>
  </Box>
);
