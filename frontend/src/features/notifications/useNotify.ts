import { useMemo } from 'react';
import { getErrorMessage } from '@/api/apiError';
import { useAppDispatch } from '@/app/hooks';
import { notified } from './notificationsSlice';

export const useNotify = () => {
  const dispatch = useAppDispatch();
  return useMemo(
    () => ({
      success: (message: string) => dispatch(notified({ message, severity: 'success' })),
      info: (message: string) => dispatch(notified({ message, severity: 'info' })),
      error: (error: unknown) =>
        dispatch(notified({ message: getErrorMessage(error), severity: 'error' })),
    }),
    [dispatch],
  );
};
