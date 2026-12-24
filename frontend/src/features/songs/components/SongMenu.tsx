import MoreIcon from '@mui/icons-material/MoreVert';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useState } from 'react';
import { useLoginGate } from '@/features/auth/hooks/useLoginGate';
import { useNotify } from '@/features/notifications/useNotify';
import { usePlayer } from '@/features/player/hooks/usePlayer';
import { AddToPlaylistDialog } from '@/features/playlists/components/AddToPlaylistDialog';
import type { Song } from '../songs.types';

export const SongMenu = ({ song }: { song: Song }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const { addToQueue } = usePlayer();
  const requireLogin = useLoginGate();
  const notify = useNotify();

  const choose = (action: () => void) => {
    setAnchor(null);
    action();
  };

  return (
    <>
      <IconButton
        size="small"
        aria-label={`More options for ${song.title}`}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ color: 'text.secondary' }}
      >
        <MoreIcon fontSize="small" />
      </IconButton>
      <Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
        <MenuItem
          onClick={() =>
            choose(() => {
              addToQueue(song);
              notify.success(`Added "${song.title}" to the queue`);
            })
          }
        >
          Add to queue
        </MenuItem>
        <MenuItem onClick={() => choose(() => requireLogin(() => setIsAdding(true)))}>
          Add to playlist
        </MenuItem>
      </Menu>
      {isAdding && <AddToPlaylistDialog song={song} onClose={() => setIsAdding(false)} />}
    </>
  );
};
