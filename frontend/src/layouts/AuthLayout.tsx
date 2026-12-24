import Box from '@mui/material/Box';
import { Outlet } from 'react-router';
import { BrandLink } from '@/components/navigation/BrandLink';

export const AuthLayout = () => (
  <Box
    component="main"
    sx={{ width: '100%', maxWidth: 440, mx: 'auto', px: 2.5, py: { xs: 4, md: 9 } }}
  >
    <Box sx={{ mb: 5 }}>
      <BrandLink />
    </Box>
    <Outlet />
  </Box>
);
