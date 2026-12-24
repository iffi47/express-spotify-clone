import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  hint?: string;
  action?: ReactNode;
}

export const EmptyState = ({ title, hint, action }: EmptyStateProps) => (
  <Stack sx={{ alignItems: 'flex-start', gap: 1, py: 2 }}>
    <Typography variant="h3" component="p">
      {title}
    </Typography>
    {hint && (
      <Typography color="textSecondary" sx={{ maxWidth: '60ch' }}>
        {hint}
      </Typography>
    )}
    {action}
  </Stack>
);
