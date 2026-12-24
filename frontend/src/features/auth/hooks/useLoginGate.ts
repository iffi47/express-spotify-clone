import { useLocation, useNavigate } from 'react-router';
import { paths } from '@/constants/paths';
import { useNotify } from '@/features/notifications/useNotify';
import { useSession } from './useSession';

/** Runs an action for logged-in users and sends everyone else to log in. */
export const useLoginGate = () => {
  const { isLoggedIn } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotify();

  return (action: () => void) => {
    if (isLoggedIn) return action();
    notify.info('Log in to do that.');
    void navigate(paths.login, { state: { from: location } });
  };
};
