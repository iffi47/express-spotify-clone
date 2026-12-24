import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { dismissed } from './notificationsSlice';

export const NotificationHost = () => {
  const dispatch = useAppDispatch();
  const current = useAppSelector((state) => state.notifications.current);
  if (!current) return null;

  const close = () => dispatch(dismissed());

  return (
    <Snackbar
      key={current.id}
      open
      autoHideDuration={5000}
      onClose={(_, reason) => reason !== 'clickaway' && close()}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert severity={current.severity} variant="filled" onClose={close}>
        {current.message}
      </Alert>
    </Snackbar>
  );
};
