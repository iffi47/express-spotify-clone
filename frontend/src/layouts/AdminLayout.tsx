import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { NavLink, Outlet } from 'react-router';
import { BrandLink } from '@/components/navigation/BrandLink';
import { Header } from '@/components/navigation/Header/Header';
import { paths } from '@/constants/paths';
import { AccountMenu } from '@/features/auth/components/AccountMenu';

const links = [
  { label: 'Overview', to: paths.admin },
  { label: 'Songs', to: paths.adminSongs },
  { label: 'Artists', to: paths.adminArtists },
  { label: 'Albums', to: paths.adminAlbums },
];

export const AdminLayout = () => (
  <>
    <Header start={<BrandLink />} end={<AccountMenu />} />
    <Box
      component="nav"
      aria-label="Admin"
      sx={{
        display: 'flex',
        overflowX: 'auto',
        px: { xs: 1, md: 3 },
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      {links.map(({ label, to }) => (
        <Button
          key={to}
          component={NavLink}
          to={to}
          end
          color="inherit"
          sx={{ flexShrink: 0, '&.active': { bgcolor: 'action.selected', color: 'primary.main' } }}
        >
          {label}
        </Button>
      ))}
    </Box>
    <Box component="main" sx={{ px: { xs: 2, md: 4 }, py: 4, width: '100%', maxWidth: 1280 }}>
      <Outlet />
    </Box>
  </>
);
