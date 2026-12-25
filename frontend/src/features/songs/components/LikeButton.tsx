import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import IconButton from '@mui/material/IconButton';
import { HintedAction } from '@/components/common/HintedAction';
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
  const label = `${isLiked ? 'Unlike' : 'Like'} ${title}`;

  const toggle = async () => {
    try {
      const { likedSongs } = await toggleLike(songId).unwrap();
      // A backend that still has the unlike bug answers with the song left in the list.
      if (isLiked && likedSongs.includes(songId)) {
        notify.info(`The server didn't remove "${title}" from your liked songs.`);
      }
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <HintedAction hint={label}>
      <IconButton
        size="small"
        aria-label={label}
        disabled={isLoading}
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
