import Button from '@mui/material/Button';
import { useLoginGate } from '@/features/auth/hooks/useLoginGate';
import { useSession } from '@/features/auth/hooks/useSession';
import { useNotify } from '@/features/notifications/useNotify';
import { useToggleFollowArtistMutation } from '@/features/profile/api/profileApi';

export const FollowArtistButton = ({ artistId }: { artistId: string }) => {
  const { user } = useSession();
  const requireLogin = useLoginGate();
  const notify = useNotify();
  const [toggleFollow, { isLoading }] = useToggleFollowArtistMutation();
  const isFollowing = Boolean(user?.followedArtists.some((artist) => artist._id === artistId));

  return (
    <Button
      variant={isFollowing ? 'outlined' : 'contained'}
      loading={isLoading}
      onClick={() => requireLogin(() => void toggleFollow(artistId).unwrap().catch(notify.error))}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  );
};
