import CloseIcon from '@mui/icons-material/Close';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import { Artwork } from '@/components/common/Artwork/Artwork';
import type { Track } from '../player.types';

interface QueueDrawerProps {
  tracks: Track[];
  currentIndex: number;
  onJump: (index: number) => void;
  onRemove: (index: number) => void;
  onClear: () => void;
  onClose: () => void;
}

export const QueueDrawer = ({
  tracks,
  currentIndex,
  onJump,
  onRemove,
  onClear,
  onClose,
}: QueueDrawerProps) => {
  const titleId = useId();
  return (
    <Drawer
      open
      anchor="right"
      onClose={onClose}
      slotProps={{
        paper: { 'aria-labelledby': titleId, sx: { width: { xs: '100%', sm: 380 }, p: 2 } },
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography id={titleId} variant="h2" sx={{ flexGrow: 1 }}>
          Queue
        </Typography>
        <Button color="inherit" onClick={onClear}>
          Clear
        </Button>
        <IconButton aria-label="Close queue" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Stack>
      <List disablePadding>
        {tracks.map((track, index) => (
          <ListItem
            // The same song can be queued twice, so its id alone isn't unique.
            key={`${track.songId}-${index}`}
            disablePadding
            secondaryAction={
              <IconButton
                edge="end"
                size="small"
                aria-label={`Remove ${track.title} from the queue`}
                onClick={() => onRemove(index)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            }
          >
            <ListItemButton
              selected={index === currentIndex}
              aria-current={index === currentIndex}
              onClick={() => onJump(index)}
              sx={{ gap: 1.5, borderRadius: 1 }}
            >
              <Artwork src={track.coverImage} sx={{ width: 40 }} />
              <ListItemText
                primary={track.title}
                secondary={track.artistName}
                slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};
