import QueueIcon from '@mui/icons-material/QueueMusic';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { useAppSelector } from '@/app/hooks';
import { Artwork } from '@/components/common/Artwork/Artwork';
import { paths } from '@/constants/paths';
import { useAudioPlayback } from '../hooks/useAudioPlayback';
import { usePlayer } from '../hooks/usePlayer';
import { selectCurrentTrack, selectHasNext } from '../playerSelectors';
import { ControlsArea, PlayerBar, SeekArea } from './MusicPlayer.styles';
import { PlayerControls } from './PlayerControls';
import { QueueDrawer } from './QueueDrawer';
import { SeekBar } from './SeekBar';
import { VolumeControl } from './VolumeControl';

/** Lives in the root layout, so music keeps playing while pages change. */
export const MusicPlayer = () => {
  useAudioPlayback();
  const player = usePlayer();
  const state = useAppSelector((root) => root.player);
  const track = useAppSelector(selectCurrentTrack);
  const hasNext = useAppSelector(selectHasNext);
  const [isQueueOpen, setIsQueueOpen] = useState(false);

  if (!track) return null;

  return (
    <PlayerBar aria-label="Music player">
      <Stack
        direction="row"
        sx={{ gridArea: 'track', gap: 1.5, alignItems: 'center', minWidth: 0 }}
      >
        <Artwork src={track.coverImage} sx={{ width: { xs: 44, md: 56 } }} />
        <Box sx={{ minWidth: 0 }}>
          <Link
            component={RouterLink}
            to={paths.song(track.songId)}
            color="inherit"
            underline="hover"
            variant="subtitle1"
            noWrap
            sx={{ display: 'block' }}
          >
            {track.title}
          </Link>
          {state.status === 'error' ? (
            <Typography variant="body2" color="error" role="alert">
              {state.errorMessage}
            </Typography>
          ) : (
            <Typography variant="body2" color="textSecondary" noWrap>
              {track.artistName}
            </Typography>
          )}
        </Box>
      </Stack>
      <ControlsArea>
        <PlayerControls
          title={track.title}
          isPlaying={state.isPlaying}
          isLoading={state.status === 'loading'}
          hasNext={hasNext}
          onToggle={player.toggle}
          onNext={player.next}
          onPrevious={() => player.previous(state.currentIndex === 0)}
        />
        <SeekArea>
          <SeekBar
            fallbackDuration={track.duration}
            disabled={state.status !== 'ready'}
            onSeek={player.seek}
          />
        </SeekArea>
      </ControlsArea>
      <Stack
        direction="row"
        sx={{ gridArea: 'extras', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}
      >
        <Tooltip title="Queue">
          <IconButton aria-label="Open queue" onClick={() => setIsQueueOpen(true)}>
            <QueueIcon />
          </IconButton>
        </Tooltip>
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <VolumeControl
            volume={state.volume}
            isMuted={state.isMuted}
            onVolumeChange={player.setVolume}
            onToggleMute={player.toggleMute}
          />
        </Box>
      </Stack>
      {isQueueOpen && (
        <QueueDrawer
          tracks={state.queue}
          currentIndex={state.currentIndex}
          onJump={player.jumpTo}
          onRemove={player.removeFromQueue}
          onClear={player.clearQueue}
          onClose={() => setIsQueueOpen(false)}
        />
      )}
    </PlayerBar>
  );
};
