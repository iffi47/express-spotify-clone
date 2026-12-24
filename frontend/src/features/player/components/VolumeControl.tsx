import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import IconButton from '@mui/material/IconButton';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';

interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

export const VolumeControl = ({
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
}: VolumeControlProps) => {
  const isSilent = isMuted || volume === 0;
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, width: 150 }}>
      <IconButton size="small" onClick={onToggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
        {isSilent ? <VolumeOffIcon /> : <VolumeUpIcon />}
      </IconButton>
      <Slider
        size="small"
        aria-label="Volume"
        min={0}
        max={100}
        value={isMuted ? 0 : Math.round(volume * 100)}
        onChange={(_, value) => onVolumeChange((value as number) / 100)}
      />
    </Stack>
  );
};
