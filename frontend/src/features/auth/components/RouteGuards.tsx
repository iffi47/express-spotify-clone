import type { ReactNode } from 'react';
import { Navigate, useLocation, type Location } from 'react-router';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { QueryState } from '@/components/feedback/QueryState';
import { paths } from '@/constants/paths';
import { useSession } from '../hooks/useSession';

interface GuardProps {
  children: ReactNode;
}

export const RequireAuth = ({ children }: GuardProps) => {
  const { isLoggedIn } = useSession();
  const location = useLocation();
  return isLoggedIn ? children : <Navigate to={paths.login} replace state={{ from: location }} />;
};

/** Keeps logged-in users off the login and register pages. */
export const GuestOnly = ({ children }: GuardProps) => {
  const { isLoggedIn } = useSession();
  const { state } = useLocation() as Location<{ from?: Location } | null>;
  return isLoggedIn ? <Navigate to={state?.from ?? paths.home} replace /> : children;
};

/** Hides admin pages. The backend still checks every admin request itself. */
export const RequireAdmin = ({ children }: GuardProps) => {
  const { user, error, refetch } = useSession();
  return (
    <RequireAuth>
      <QueryState
        isLoading={!user && !error}
        error={user ? undefined : error}
        onRetry={refetch}
        isEmpty={!user?.isAdmin}
        loading={<LoadingSpinner />}
        empty={
          <EmptyState title="Admins only" hint="Your account can't manage the music catalogue." />
        }
      >
        {children}
      </QueryState>
    </RequireAuth>
  );
};
