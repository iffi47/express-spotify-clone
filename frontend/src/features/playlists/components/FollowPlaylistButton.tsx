import Button from '@mui/material/Button';
import { HintedAction } from '@/components/common/HintedAction';
import { BACKEND_FIXES_APPLIED } from '@/constants/config';
import { useLoginGate } from '@/features/auth/hooks/useLoginGate';
import { useSession } from '@/features/auth/hooks/useSession';
import { useNotify } from '@/features/notifications/useNotify';
import { useToggleFollowPlaylistMutation } from '@/features/profile/api/profileApi';

export const FollowPlaylistButton = ({ playlistId }: { playlistId: string }) => {
  const { user } = useSession();
  const requireLogin = useLoginGate();
  const notify = useNotify();
  const [toggleFollow, { isLoading }] = useToggleFollowPlaylistMutation();
  const isFollowing = Boolean(user?.followedPlaylists.some(({ _id }) => _id === playlistId));
  // The unfixed backend treats every request as another follow.
  const isLocked = isFollowing && !BACKEND_FIXES_APPLIED;
  const label = isFollowing ? (isLocked ? 'Following' : 'Unfollow') : 'Follow';

  return (
    <HintedAction hint={isLocked ? "Unfollowing isn't available yet." : ''}>
      <Button
        variant={isFollowing ? 'outlined' : 'contained'}
        disabled={isLocked}
        loading={isLoading}
        onClick={() =>
          requireLogin(() => void toggleFollow(playlistId).unwrap().catch(notify.error))
        }
      >
        {label}
      </Button>
    </HintedAction>
  );
};
