import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useGetProfileQuery } from '@/features/profile/api/profileApi';
import { loggedOut } from '../authSlice';

export const useSession = () => {
  const dispatch = useAppDispatch();
  const isLoggedIn = useAppSelector((state) => Boolean(state.auth.token));
  const { currentData, isLoading, error, refetch } = useGetProfileQuery(undefined, {
    skip: !isLoggedIn,
  });
  const logout = useCallback(() => dispatch(loggedOut()), [dispatch]);

  return {
    isLoggedIn,
    user: isLoggedIn ? currentData : undefined,
    isLoading,
    error,
    refetch,
    logout,
  };
};
