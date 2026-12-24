import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';

interface SectionProps {
  title: string;
  moreHref?: string;
  children: ReactNode;
}

export const Section = ({ title, moreHref, children }: SectionProps) => {
  const titleId = useId();
  return (
    <Box component="section" aria-labelledby={titleId} sx={{ mb: 6 }}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 2 }}
      >
        <Typography variant="h2" id={titleId}>
          {title}
        </Typography>
        {moreHref && (
          <Link
            component={RouterLink}
            to={moreHref}
            color="text.secondary"
            underline="hover"
            variant="body2"
            aria-label={`See all: ${title}`}
          >
            See all
          </Link>
        )}
      </Stack>
      {children}
    </Box>
  );
};
