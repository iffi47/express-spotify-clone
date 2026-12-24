import { baseApi } from '@/api/baseApi';
import type { Credentials, LoginResponse, Registration } from '../auth.types';

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, Credentials>({
      query: (body) => ({ url: '/users/login', method: 'POST', body }),
    }),
    register: build.mutation<unknown, Registration>({
      query: (body) => ({ url: '/users/register', method: 'POST', body }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
