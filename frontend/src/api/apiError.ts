import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export type ApiErrorKind = 'network' | 'unauthorized' | 'forbidden' | 'notFound' | 'server';

export interface ApiError {
  kind: ApiErrorKind;
  message: string;
}

const FALLBACK_MESSAGE = 'Something went wrong. Try again.';

const serverMessage = (data: unknown) =>
  typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'
    ? data.message
    : undefined;

/**
 * The backend's error handler answers 500 for every thrown error, so the
 * message is the only clue to what happened. Real status codes win when present.
 */
const classify = (status: number, message: string): ApiErrorKind => {
  if (status === 401 || /^not authorized user|bearer token is required/i.test(message)) {
    return 'unauthorized';
  }
  if (status === 403 || /not authorized|only the playlist creator|is private/i.test(message)) {
    return 'forbidden';
  }
  if (status === 404 || /not found|cast to objectid failed/i.test(message)) return 'notFound';
  return 'server';
};

export const toApiError = (error: FetchBaseQueryError): ApiError => {
  const message = serverMessage('data' in error ? error.data : undefined);
  if (typeof error.status !== 'number' || (!message && error.status >= 500)) {
    return { kind: 'network', message: "Can't reach the server. Check it is running, then retry." };
  }
  const kind = classify(error.status, message ?? '');
  return { kind, message: message ?? FALLBACK_MESSAGE };
};

const isApiError = (error: unknown): error is ApiError =>
  typeof error === 'object' && error !== null && 'kind' in error && 'message' in error;

export const getErrorMessage = (error: unknown) =>
  isApiError(error) ? error.message : FALLBACK_MESSAGE;
