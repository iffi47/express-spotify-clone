import { styled } from '@mui/material/styles';
import { layoutSizes } from '@/theme';

export const SidebarRoot = styled('aside')(({ theme }) => ({
  width: layoutSizes.sidebar,
  flexShrink: 0,
  position: 'sticky',
  top: 0,
  alignSelf: 'flex-start',
  padding: theme.spacing(2.5, 1.5),
  [theme.breakpoints.down('md')]: { display: 'none' },
}));

export const NavList = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  margin: theme.spacing(3, 0, 0),
  padding: 0,
  '& a': {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.75),
    padding: theme.spacing(1.1, 1.5),
    borderRadius: 8,
    textDecoration: 'none',
    fontWeight: 550,
    color: theme.palette.text.secondary,
    '&:hover': { color: theme.palette.text.primary },
    '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}` },
    '&.active': {
      color: theme.palette.text.primary,
      backgroundColor: theme.palette.background.paper,
      '& svg': { color: theme.palette.primary.main },
    },
  },
}));
