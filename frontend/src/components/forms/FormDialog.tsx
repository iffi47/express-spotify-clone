import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import { useId, type FormEventHandler, type ReactNode } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';

interface FormDialogProps {
  title: string;
  submitLabel: string;
  isSaving: boolean;
  error?: unknown;
  onSubmit: FormEventHandler;
  onClose: () => void;
  children: ReactNode;
}

export const FormDialog = ({
  title,
  submitLabel,
  isSaving,
  error,
  onSubmit,
  onClose,
  children,
}: FormDialogProps) => {
  const titleId = useId();
  const isSmall = useMediaQuery<Theme>((theme) => theme.breakpoints.down('sm'));
  return (
    <Dialog
      open
      fullScreen={isSmall}
      onClose={isSaving ? undefined : onClose}
      aria-labelledby={titleId}
    >
      {isSaving && <LinearProgress aria-label="Saving" />}
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id={`${titleId}-form`}
          noValidate
          onSubmit={onSubmit}
          sx={{ gap: 2.5, pt: 1 }}
        >
          {children}
          {Boolean(error) && <ErrorState error={error} />}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" form={`${titleId}-form`} variant="contained" loading={isSaving}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
