import Box from '@mui/material/Box';
import { keyframes, styled } from '@mui/material/styles';

const spin = keyframes({ to: { transform: 'rotate(360deg)' } });

export const SleeveRoot = styled(Box)({
  position: 'relative',
  flexShrink: 0,
  // Leaves room for the part of the record that sticks out.
  width: 'calc(var(--sleeve) * 1.42)',
  height: 'var(--sleeve)',
});

export const Sleeve = styled(Box)({
  position: 'absolute',
  inset: 0,
  width: 'var(--sleeve)',
  boxShadow: '10px 0 24px -8px rgba(8, 5, 22, 0.75)',
});

export const Disc = styled(Box, { shouldForwardProp: (prop) => prop !== 'isSpinning' })<{
  isSpinning: boolean;
}>(({ theme, isSpinning }) => ({
  position: 'absolute',
  top: '3%',
  right: 0,
  width: 'calc(var(--sleeve) * 0.94)',
  aspectRatio: '1',
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  background: `
    conic-gradient(from 20deg, transparent 0 8%, rgba(255,255,255,0.13) 13%, transparent 19% 50%, rgba(255,255,255,0.13) 63%, transparent 69%),
    repeating-radial-gradient(circle, #0a0716 0 2px, #1c1533 2px 4px)`,
  '&::after': {
    content: '""',
    position: 'absolute',
    width: '4%',
    aspectRatio: '1',
    borderRadius: '50%',
    backgroundColor: theme.palette.background.default,
  },
  '@media (prefers-reduced-motion: no-preference)': {
    animation: `${spin} 3.6s linear infinite`,
    animationPlayState: isSpinning ? 'running' : 'paused',
  },
}));
