import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '@/constants/paths';
import { useLoginGate } from '@/features/auth/hooks/useLoginGate';
import { PlaylistFormDialog } from './PlaylistFormDialog';

export const NewPlaylistButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const requireLogin = useLoginGate();
  const navigate = useNavigate();
  return (
    <>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => requireLogin(() => setIsOpen(true))}
      >
        New playlist
      </Button>
      {isOpen && (
        <PlaylistFormDialog
          onClose={() => setIsOpen(false)}
          onCreated={(id) => void navigate(paths.playlist(id))}
        />
      )}
    </>
  );
};
