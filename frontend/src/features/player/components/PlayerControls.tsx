import NextIcon from '@mui/icons-material/SkipNextRounded';
import PreviousIcon from '@mui/icons-material/SkipPreviousRounded';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { PlayButton } from '@/components/common/PlayButton';

interface PlayerControlsProps {
  title: string;
  isPlaying: boolean;
  isLoading: boolean;
  hasNext: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const PlayerControls = ({
  title,
  isPlaying,
  isLoading,
  hasNext,
  onToggle,
  onNext,
  onPrevious,
}: PlayerControlsProps) => (
  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'center', gap: 1 }}>
    <IconButton aria-label="Previous song" onClick={onPrevious}>
      <PreviousIcon />
    </IconButton>
    {isLoading ? (
      <CircularProgress size={40} aria-label={`Loading ${title}`} />
    ) : (
      <PlayButton label={title} size="small" isPlaying={isPlaying} onToggle={onToggle} />
    )}
    <IconButton aria-label="Next song" onClick={onNext} disabled={!hasNext}>
      <NextIcon />
    </IconButton>
  </Stack>
);
