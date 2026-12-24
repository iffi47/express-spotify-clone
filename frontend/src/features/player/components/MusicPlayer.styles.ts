import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const PlayerBar = styled('section')(({ theme }) => ({
  display: 'grid',
  gridTemplateAreas: '"track controls extras"',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr)',
  alignItems: 'center',
  gap: theme.spacing(3),
  padding: theme.spacing(1, 2.5),
  backgroundColor: '#2c2450',
  borderTop: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('md')]: {
    gridTemplateAreas: '"track controls extras" "seek seek seek"',
    gridTemplateColumns: 'minmax(0, 1fr) auto auto',
    gap: theme.spacing(0, 1),
    padding: theme.spacing(1, 1.5, 0.25),
  },
}));

export const ControlsArea = styled(Box)(({ theme }) => ({
  gridArea: 'controls',
  // On small screens the seek bar moves to its own full-width row.
  [theme.breakpoints.down('md')]: { display: 'contents' },
}));

export const SeekArea = styled(Box)(({ theme }) => ({
  [theme.breakpoints.down('md')]: { gridArea: 'seek' },
}));
