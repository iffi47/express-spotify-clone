import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const Row = styled('li', { shouldForwardProp: (prop) => prop !== 'isActive' })<{
  isActive: boolean;
}>(({ theme, isActive }) => ({
  display: 'grid',
  gridTemplateColumns: '40px 44px minmax(0, 3fr) minmax(0, 2fr) auto 52px',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  padding: theme.spacing(0.75, 1),
  borderRadius: 8,
  backgroundColor: isActive ? theme.palette.action.selected : 'transparent',
  '&:hover': { backgroundColor: isActive ? undefined : theme.palette.action.hover },
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: '36px 44px minmax(0, 1fr) auto',
    gap: theme.spacing(1),
    padding: theme.spacing(0.75, 0),
  },
}));

export const WideOnly = styled(Box)(({ theme }) => ({
  minWidth: 0,
  [theme.breakpoints.down('md')]: { display: 'none' },
}));
