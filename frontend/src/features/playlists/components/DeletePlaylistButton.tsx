import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { HintedAction } from '@/components/common/HintedAction';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { BACKEND_FIXES_APPLIED } from '@/constants/config';
import { paths } from '@/constants/paths';
import { useNotify } from '@/features/notifications/useNotify';
import { useDeletePlaylistMutation } from '../api/playlistsApi';

interface DeletePlaylistButtonProps {
  playlist: { _id: string; name: string };
}

export const DeletePlaylistButton = ({ playlist }: DeletePlaylistButtonProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [deletePlaylist, { isLoading }] = useDeletePlaylistMutation();
  const navigate = useNavigate();
  const notify = useNotify();

  const confirm = async () => {
    try {
      await deletePlaylist(playlist._id).unwrap();
      notify.success('Playlist deleted');
      void navigate(paths.library, { replace: true });
    } catch (error) {
      setIsConfirming(false);
      notify.error(error);
    }
  };

  return (
    <>
      {/* The unfixed backend deletes the first playlist it finds, whoever owns it. */}
      <HintedAction
        hint={BACKEND_FIXES_APPLIED ? 'Delete playlist' : "Deleting playlists isn't available yet."}
      >
        <IconButton
          aria-label="Delete playlist"
          disabled={!BACKEND_FIXES_APPLIED}
          onClick={() => setIsConfirming(true)}
        >
          <DeleteIcon />
        </IconButton>
      </HintedAction>
      {isConfirming && (
        <ConfirmationDialog
          title={`Delete “${playlist.name}”?`}
          message="This removes the playlist for you and everyone who follows it. The songs stay available."
          confirmLabel="Delete playlist"
          isBusy={isLoading}
          onConfirm={() => void confirm()}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </>
  );
};
