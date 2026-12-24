import RemoveIcon from '@mui/icons-material/Close';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import { useId } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { useNotify } from '@/features/notifications/useNotify';
import { useGetAllSongsQuery, useUpdateSongMutation } from '@/features/songs/api/songsApi';
import { useAlbumSongs } from '@/features/songs/hooks/useSongLookup';
import type { Song } from '@/features/songs/songs.types';

interface AlbumSongsDialogProps {
  album: { _id: string; title: string };
  onClose: () => void;
}

/**
 * The album add-songs and remove-songs endpoints never answer, so this changes
 * each song's own album list through the song update endpoint.
 */
export const AlbumSongsDialog = ({ album, onClose }: AlbumSongsDialogProps) => {
  const titleId = useId();
  const notify = useNotify();
  const { data: allSongs = [] } = useGetAllSongsQuery();
  const { songs, isLoading, error, refetch } = useAlbumSongs(album._id);
  const [updateSong, { isLoading: isSaving }] = useUpdateSongMutation();

  const otherAlbumIds = (song: Song) =>
    (song.album ?? []).filter((entry) => entry && entry._id !== album._id).map(({ _id }) => _id);

  const setAlbums = (song: Song, albumIds: string[], message: string) =>
    updateSong({ id: song._id, changes: { album: albumIds } })
      .unwrap()
      .then(() => notify.success(message))
      .catch(notify.error);

  return (
    <Dialog open onClose={onClose} aria-labelledby={titleId}>
      <DialogTitle id={titleId}>Songs on “{album.title}”</DialogTitle>
      <DialogContent>
        <Autocomplete
          options={allSongs.filter((song) => !songs.includes(song))}
          getOptionLabel={(song) => `${song.title} by ${song.artist?.name ?? 'Unknown artist'}`}
          getOptionKey={(song) => song._id}
          value={null}
          blurOnSelect
          clearOnBlur
          disabled={isSaving}
          onChange={(_, song) => {
            if (song) {
              void setAlbums(song, [...otherAlbumIds(song), album._id], `Added "${song.title}"`);
            }
          }}
          renderInput={(params) => <TextField {...params} label="Add a song" margin="dense" />}
        />
        <QueryState
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          isEmpty={songs.length === 0}
          loading={<SkeletonLoader variant="rows" count={3} />}
          empty={<EmptyState title="No songs on this album yet" />}
        >
          <List>
            {songs.map((song) => (
              <ListItem
                key={song._id}
                disableGutters
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={`Remove ${song.title} from the album`}
                    disabled={isSaving}
                    onClick={() =>
                      void setAlbums(song, otherAlbumIds(song), `Removed "${song.title}"`)
                    }
                  >
                    <RemoveIcon />
                  </IconButton>
                }
              >
                <ListItemText primary={song.title} secondary={song.artist?.name} />
              </ListItem>
            ))}
          </List>
        </QueryState>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Done</Button>
      </DialogActions>
    </Dialog>
  );
};
