import type { PaletteOptions } from '@mui/material/styles';

/** Ink-violet surfaces with a marigold record label as the single accent. */
export const palette: PaletteOptions = {
  mode: 'dark',
  primary: { main: '#ffc145', light: '#ffd57f', dark: '#e0a11f', contrastText: '#17132b' },
  secondary: { main: '#ff7a8a', contrastText: '#17132b' },
  error: { main: '#ff8f85', contrastText: '#17132b' },
  success: { main: '#7fd8b0', contrastText: '#17132b' },
  info: { main: '#a9b8ff', contrastText: '#17132b' },
  background: { default: '#17132b', paper: '#221c3d' },
  text: { primary: '#f4f0fb', secondary: '#b3a9cf' },
  divider: 'rgba(179, 169, 207, 0.16)',
  action: { hover: 'rgba(179, 169, 207, 0.1)', selected: 'rgba(255, 193, 69, 0.14)' },
};
