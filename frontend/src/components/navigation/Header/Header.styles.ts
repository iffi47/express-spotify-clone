import { styled } from '@mui/material/styles';
import { layoutSizes } from '@/theme';

export const HeaderRoot = styled('header')(({ theme }) => ({
  position: 'sticky',
  top: 0,
  zIndex: theme.zIndex.appBar,
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  height: layoutSizes.header,
  padding: theme.spacing(0, 4),
  backgroundColor: theme.palette.background.default,
  [theme.breakpoints.down('md')]: { padding: theme.spacing(0, 2) },
}));
