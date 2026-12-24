import type { ThemeOptions } from '@mui/material/styles';

const display = "'Bricolage Grotesque Variable', system-ui, sans-serif";

export const typography: ThemeOptions['typography'] = {
  fontFamily: "'Figtree Variable', system-ui, sans-serif",
  h1: {
    fontFamily: display,
    fontWeight: 700,
    fontSize: 'clamp(2.25rem, 1.4rem + 3.4vw, 4rem)',
    lineHeight: 1.02,
    letterSpacing: '-0.03em',
  },
  h2: { fontFamily: display, fontWeight: 650, fontSize: '1.5rem', letterSpacing: '-0.015em' },
  h3: { fontFamily: display, fontWeight: 600, fontSize: '1.125rem' },
  subtitle1: { fontWeight: 600, lineHeight: 1.35 },
  button: { textTransform: 'none', fontWeight: 650 },
};
