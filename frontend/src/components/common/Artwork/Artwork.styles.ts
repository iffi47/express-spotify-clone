import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const ArtworkFrame = styled(Box, { shouldForwardProp: (prop) => prop !== 'isRound' })<{
  isRound?: boolean;
}>(({ theme, isRound }) => ({
  aspectRatio: '1',
  flexShrink: 0,
  overflow: 'hidden',
  display: 'grid',
  placeItems: 'center',
  color: theme.palette.text.secondary,
  backgroundColor: '#352c59',
  borderRadius: isRound ? '50%' : 6,
  '& img': { width: '100%', height: '100%', objectFit: 'cover' },
}));
