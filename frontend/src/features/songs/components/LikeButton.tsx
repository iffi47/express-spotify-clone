import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import IconButton from '@mui/material/IconButton';
import { HintedAction } from '@/components/common/HintedAction';
import { BACKEND_FIXES_APPLIED } from '@/constants/config';
import { useLoginGate } from '@/features/auth/hooks/useLoginGate';
import { useSession } from '@/features/auth/hooks/useSession';
import { useNotify } from '@/features/notifications/useNotify';
import { useToggleLikeSongMutation } from '@/features/profile/api/profileApi';

interface LikeButtonProps {
  songId: string;
  title: string;
}

export const LikeButton = ({ songId, title }: LikeButtonProps) => {
  const { user } = useSession();
  const requireLogin = useLoginGate();
  const notify = useNotify();
  const [toggleLike, { isLoading }] = useToggleLikeSongMutation();

  const isLiked = Boolean(user?.likedSongs.some((song) => song._id === songId));
  // The unfixed backend never removes a like, but lowers the song's like count.
  const isLocked = isLiked && !BACKEND_FIXES_APPLIED;
  const label = `${isLiked ? 'Unlike' : 'Like'} ${title}`;

  const toggle = () => toggleLike(songId).unwrap().catch(notify.error);

  return (
    <HintedAction hint={isLocked ? "Liked. Unliking isn't available yet." : label}>
      <IconButton
        size="small"
        aria-label={label}
        disabled={isLocked || isLoading}
        onClick={() => requireLogin(() => void toggle())}
        sx={{ color: 'text.secondary' }}
      >
        {isLiked ? (
          <FavoriteIcon fontSize="small" sx={{ color: 'secondary.main' }} />
        ) : (
          <FavoriteBorderIcon fontSize="small" />
        )}
      </IconButton>
    </HintedAction>
  );
};
