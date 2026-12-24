import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { EmptyState } from './EmptyState';

/** Shown when a page crashes or its code fails to load. */
export const ErrorBoundaryPage = () => (
  <Box sx={{ p: 4 }}>
    <EmptyState
      title="This page didn't load"
      hint="Reload to try again. If it keeps happening, check your connection."
      action={
        <Button variant="contained" onClick={() => window.location.reload()}>
          Reload
        </Button>
      }
    />
  </Box>
);
