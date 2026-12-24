import UploadIcon from '@mui/icons-material/UploadFile';
import Button from '@mui/material/Button';
import type { Ref } from 'react';
import { HiddenInput } from './FilePickerButton.styles';

interface FilePickerButtonProps {
  label: string;
  accept: string[];
  onPick: (file: File) => void;
  onBlur?: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

export const FilePickerButton = ({
  label,
  accept,
  onPick,
  onBlur,
  inputRef,
}: FilePickerButtonProps) => (
  <Button
    component="label"
    role={undefined}
    variant="outlined"
    startIcon={<UploadIcon />}
    tabIndex={-1}
    sx={{ '&:focus-within': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 } }}
  >
    {label}
    <HiddenInput
      ref={inputRef}
      type="file"
      accept={accept.join(',')}
      onBlur={onBlur}
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) onPick(file);
        // Lets the same file be picked again after it is removed.
        event.target.value = '';
      }}
    />
  </Button>
);
