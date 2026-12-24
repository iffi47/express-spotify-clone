import { useAppDispatch } from '@/app/hooks';
import { useLoginMutation, useRegisterMutation } from '../api/authApi';
import type { Credentials, Registration } from '../auth.types';
import { sessionStarted } from '../authSlice';

export const useAuthActions = () => {
  const dispatch = useAppDispatch();
  const [requestLogin] = useLoginMutation();
  const [requestRegister] = useRegisterMutation();

  const login = async (credentials: Credentials) => {
    const { token } = await requestLogin(credentials).unwrap();
    dispatch(sessionStarted({ token }));
  };

  /** Registering returns no token, so log in straight after. */
  const register = async ({ name, email, password }: Registration) => {
    await requestRegister({ name, email, password }).unwrap();
    await login({ email, password });
  };

  return { login, register };
};
