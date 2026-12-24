import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { useId, useState } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { useNotify } from '@/features/notifications/useNotify';
import { formatCount } from '@/utils/format';
import { useAddSongsToPlaylistMutation, useGetMyPlaylistsQuery } from '../api/playlistsApi';
import { PlaylistFormDialog } from './PlaylistFormDialog';

interface AddToPlaylistDialogProps {
  song: { _id: string; title: string };
  onClose: () => void;
}

export const AddToPlaylistDialog = ({ song, onClose }: AddToPlaylistDialogProps) => {
  const titleId = useId();
  const notify = useNotify();
  const [isCreating, setIsCreating] = useState(false);
  const { data = [], isLoading, error, refetch } = useGetMyPlaylistsQuery();
  const [addSongs, { isLoading: isAdding }] = useAddSongsToPlaylistMutation();

  const addTo = async (playlistId: string) => {
    try {
      await addSongs({ id: playlistId, songIds: [song._id] }).unwrap();
      notify.success(`Added "${song.title}" to the playlist`);
      onClose();
    } catch (failure) {
      notify.error(failure);
    }
  };

  if (isCreating) {
    return (
      <PlaylistFormDialog onClose={() => setIsCreating(false)} onCreated={(id) => void addTo(id)} />
    );
  }

  return (
    <Dialog open maxWidth="xs" onClose={onClose} aria-labelledby={titleId}>
      <DialogTitle id={titleId}>Add “{song.title}” to a playlist</DialogTitle>
      <DialogContent>
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={data.length === 0}
          loading={<SkeletonLoader variant="rows" count={3} />}
          empty={<EmptyState title="You have no playlists yet" hint="Create one to start." />}
        >
          <List disablePadding>
            {data.map((playlist) => {
              const isIncluded = playlist.songs.includes(song._id);
              return (
                <ListItemButton
                  key={playlist._id}
                  disabled={isIncluded || isAdding}
                  onClick={() => void addTo(playlist._id)}
                >
                  <ListItemText
                    primary={playlist.name}
                    secondary={
                      isIncluded ? 'Already added' : formatCount(playlist.songs.length, 'song')
                    }
                  />
                </ListItemButton>
              );
            })}
          </List>
        </QueryState>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => setIsCreating(true)}>New playlist</Button>
      </DialogActions>
    </Dialog>
  );
};
