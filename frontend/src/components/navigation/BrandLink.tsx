import Link from '@mui/material/Link';
import { Link as RouterLink } from 'react-router';
import { APP_NAME } from '@/constants/config';
import { paths } from '@/constants/paths';

export const BrandLink = () => (
  <Link
    component={RouterLink}
    to={paths.home}
    color="inherit"
    underline="none"
    variant="h2"
    sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
  >
    <img src="/favicon.svg" alt="" width={28} height={28} />
    {APP_NAME}
  </Link>
);
