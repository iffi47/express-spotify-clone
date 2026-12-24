import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { formatDuration } from '@/utils/format';
import { usePlaybackProgress } from '../hooks/usePlaybackProgress';

interface SeekBarProps {
  /** Used until the audio file reports its own length. */
  fallbackDuration: number;
  disabled: boolean;
  onSeek: (seconds: number) => void;
}

export const SeekBar = ({ fallbackDuration, disabled, onSeek }: SeekBarProps) => {
  const progress = usePlaybackProgress();
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const duration = progress.duration || fallbackDuration;
  const position = Math.min(dragPosition ?? progress.currentTime, duration);

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, width: '100%' }}>
      <TimeLabel seconds={position} />
      <Slider
        size="small"
        aria-label="Seek"
        min={0}
        max={duration || 1}
        step={1}
        value={position}
        disabled={disabled}
        getAriaValueText={(seconds) => `${formatDuration(seconds)} of ${formatDuration(duration)}`}
        onChange={(_, value) => setDragPosition(value as number)}
        onChangeCommitted={(_, value) => {
          setDragPosition(null);
          onSeek(value as number);
        }}
        sx={{ py: 1 }}
      />
      <TimeLabel seconds={duration} />
    </Stack>
  );
};

const TimeLabel = ({ seconds }: { seconds: number }) => (
  <Typography
    variant="caption"
    color="textSecondary"
    sx={{ minWidth: 34, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}
  >
    {formatDuration(seconds)}
  </Typography>
);
