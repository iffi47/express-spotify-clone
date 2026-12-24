import PauseIcon from '@mui/icons-material/PauseRounded';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';
import Fab from '@mui/material/Fab';

interface PlayButtonProps {
  label: string;
  isPlaying: boolean;
  onToggle: () => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
}

export const PlayButton = ({ label, isPlaying, onToggle, size, disabled }: PlayButtonProps) => (
  <Fab
    color="primary"
    size={size}
    disabled={disabled}
    onClick={onToggle}
    aria-label={`${isPlaying ? 'Pause' : 'Play'} ${label}`}
    sx={{ boxShadow: 'none', flexShrink: 0 }}
  >
    {isPlaying ? <PauseIcon /> : <PlayIcon />}
  </Fab>
);
