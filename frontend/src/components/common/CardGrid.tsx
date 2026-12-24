import Box from '@mui/material/Box';
import type { ReactNode } from 'react';

export const CardGrid = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: {
        xs: 'repeat(2, minmax(0, 1fr))',
        sm: 'repeat(auto-fill, minmax(168px, 1fr))',
      },
      columnGap: 2.5,
      rowGap: 3.5,
    }}
  >
    {children}
  </Box>
);
