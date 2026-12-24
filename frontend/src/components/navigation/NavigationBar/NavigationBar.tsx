import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import { NavLink, matchPath, useLocation } from 'react-router';
import { layoutSizes } from '@/theme';
import type { NavItem } from '../navItems';

/** The main navigation on phones and tablets. */
export const NavigationBar = ({ items }: { items: NavItem[] }) => {
  const { pathname } = useLocation();
  const current = items.find((item) =>
    matchPath({ path: item.to, end: item.to === '/' }, pathname),
  );
  return (
    <BottomNavigation
      component="nav"
      aria-label="Main"
      showLabels
      value={current?.to ?? false}
      sx={{ display: { md: 'none' }, height: layoutSizes.bottomNav, bgcolor: 'background.paper' }}
    >
      {items.map(({ label, to, icon: Icon }) => (
        <BottomNavigationAction
          key={to}
          value={to}
          label={label}
          icon={<Icon />}
          component={NavLink}
          to={to}
        />
      ))}
    </BottomNavigation>
  );
};
