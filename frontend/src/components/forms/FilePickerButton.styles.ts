import { styled } from '@mui/material/styles';

/** Invisible but focusable, so the picker still works from the keyboard. */
export const HiddenInput = styled('input')({
  position: 'absolute',
  inset: 0,
  opacity: 0,
  cursor: 'pointer',
  '&::file-selector-button': { cursor: 'pointer' },
});
