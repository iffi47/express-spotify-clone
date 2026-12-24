import { NavLink } from 'react-router';
import { BrandLink } from '../BrandLink';
import type { NavItem } from '../navItems';
import { NavList, SidebarRoot } from './Sidebar.styles';

interface SidebarProps {
  /** Each group is drawn as its own list. */
  groups: NavItem[][];
}

export const Sidebar = ({ groups }: SidebarProps) => (
  <SidebarRoot>
    <BrandLink />
    <nav aria-label="Main">
      {groups.map((items) => (
        <NavList key={items[0]?.to}>
          {items.map(({ label, to, icon: Icon, isExact }) => (
            <li key={to}>
              <NavLink to={to} end={isExact}>
                <Icon fontSize="small" />
                {label}
              </NavLink>
            </li>
          ))}
        </NavList>
      ))}
    </nav>
  </SidebarRoot>
);
