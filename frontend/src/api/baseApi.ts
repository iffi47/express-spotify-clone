import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
} from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '@/constants/config';
import { loggedOut, type AuthState } from '@/features/auth/authSlice';
import { toApiError, type ApiError } from './apiError';

const selectToken = (state: unknown) => (state as { auth: AuthState }).auth.token;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = selectToken(getState());
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiError> = async (
  args,
  api,
  extraOptions,
) => {
  const tokenUsed = selectToken(api.getState());
  const result = await rawBaseQuery(args, api, extraOptions);
  if (!result.error) return { data: result.data };

  const error = toApiError(result.error);
  // Ignore a late failure that belongs to a session that has already ended.
  if (error.kind === 'unauthorized' && tokenUsed && tokenUsed === selectToken(api.getState())) {
    api.dispatch(loggedOut());
    return { error: { ...error, message: 'Your session has ended. Log in again.' } };
  }
  return { error };
};

/** Feature modules add their own endpoints with `injectEndpoints`. */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Song', 'Artist', 'Album', 'Playlist', 'Profile'],
  endpoints: () => ({}),
});
