import { createTheme } from '@mui/material/styles';
import { components } from './components';
import { palette } from './palette';
import { typography } from './typography';

export const theme = createTheme({
  palette,
  typography,
  components,
  shape: { borderRadius: 10 },
});

export const layoutSizes = { sidebar: 232, header: 68, bottomNav: 60 } as const;
