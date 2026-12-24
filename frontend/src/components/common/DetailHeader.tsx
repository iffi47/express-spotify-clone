import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface DetailHeaderProps {
  title: string;
  artwork: ReactNode;
  badge?: ReactNode;
  meta?: ReactNode;
  description?: string;
  actions?: ReactNode;
}

/** The top of a song, artist, album or playlist page. */
export const DetailHeader = ({
  title,
  artwork,
  badge,
  meta,
  description,
  actions,
}: DetailHeaderProps) => (
  <Stack
    component="header"
    direction={{ xs: 'column', md: 'row' }}
    sx={{ gap: { xs: 3, md: 5 }, alignItems: { md: 'center' }, mb: 5 }}
  >
    {artwork}
    <Box sx={{ minWidth: 0 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
        <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
        {badge}
      </Stack>
      {meta && (
        <Stack
          direction="row"
          sx={{ flexWrap: 'wrap', columnGap: 2.5, rowGap: 0.5, mt: 1.5, color: 'text.secondary' }}
        >
          {meta}
        </Stack>
      )}
      {description && (
        <Typography sx={{ mt: 2, maxWidth: '65ch', whiteSpace: 'pre-line' }}>
          {description}
        </Typography>
      )}
      {actions && (
        <Stack direction="row" sx={{ mt: 3, gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          {actions}
        </Stack>
      )}
    </Box>
  </Stack>
);
