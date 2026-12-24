import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { HeaderRoot } from './Header.styles';

interface HeaderProps {
  start: ReactNode;
  end: ReactNode;
}

export const Header = ({ start, end }: HeaderProps) => (
  <HeaderRoot>
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>{start}</Box>
    {end}
  </HeaderRoot>
);
