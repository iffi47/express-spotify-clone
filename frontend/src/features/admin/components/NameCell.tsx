import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { Artwork } from '@/components/common/Artwork/Artwork';

interface NameCellProps {
  name: string;
  image: string;
  href: string;
  isRound?: boolean;
  badge?: ReactNode;
}

export const NameCell = ({ name, image, href, isRound, badge }: NameCellProps) => (
  <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
    <Artwork src={image} isRound={isRound} sx={{ width: 40 }} />
    <Link component={RouterLink} to={href} color="inherit" underline="hover">
      {name}
    </Link>
    {badge}
  </Stack>
);
