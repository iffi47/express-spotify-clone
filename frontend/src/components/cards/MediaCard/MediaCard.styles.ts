import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const CardRoot = styled('article')({
  position: 'relative',
  minWidth: 0,
  '& .media-card-play': { opacity: 0, transition: 'opacity 140ms' },
  '&:hover .media-card-play, &:focus-within .media-card-play, & .media-card-play.is-active': {
    opacity: 1,
  },
  // Touch screens have no hover, so keep the button visible.
  '@media (hover: none)': { '& .media-card-play': { opacity: 1 } },
});

export const PlaySlot = styled(Box)({ position: 'absolute', right: 10, bottom: 10 });
