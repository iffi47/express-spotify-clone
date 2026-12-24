import type { ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface QueryStateProps {
  isLoading: boolean;
  error?: unknown;
  isEmpty?: boolean;
  onRetry?: () => void;
  loading: ReactNode;
  empty?: ReactNode;
  children: ReactNode;
}

/** Picks between the loading, error, empty and loaded views of a query. */
export const QueryState = ({
  isLoading,
  error,
  isEmpty,
  onRetry,
  loading,
  empty = null,
  children,
}: QueryStateProps) => {
  if (isLoading) return loading;
  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  return isEmpty ? empty : children;
};
