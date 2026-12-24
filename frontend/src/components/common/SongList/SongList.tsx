import PauseIcon from '@mui/icons-material/PauseRounded';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { paths } from '@/constants/paths';
import { formatDuration } from '@/utils/format';
import { Artwork } from '../Artwork/Artwork';
import { ExplicitBadge } from '../ExplicitBadge';
import { Row, WideOnly } from './SongList.styles';
import type { SongListItem, SongListProps } from './SongList.types';

export const SongList = <T extends SongListItem>({
  songs,
  label,
  getImage,
  activeSongId,
  isPlaying,
  onPlay,
  renderActions,
}: SongListProps<T>) => (
  <Box component="ul" aria-label={label} sx={{ listStyle: 'none', p: 0, m: 0 }}>
    {songs.map((song, index) => {
      const isActive = song._id === activeSongId;
      const isRowPlaying = isActive && isPlaying;
      const album = song.album?.find(Boolean);
      return (
        <Row key={song._id} isActive={isActive}>
          <IconButton
            size="small"
            color={isActive ? 'primary' : 'default'}
            onClick={() => onPlay(index)}
            aria-label={`${isRowPlaying ? 'Pause' : 'Play'} ${song.title}`}
          >
            {isRowPlaying ? <PauseIcon /> : <PlayIcon />}
          </IconButton>
          <Artwork src={getImage(song)} sx={{ width: 44 }} />
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
              <Link
                component={RouterLink}
                to={paths.song(song._id)}
                color={isActive ? 'primary' : 'inherit'}
                underline="hover"
                variant="subtitle1"
                noWrap
              >
                {song.title}
              </Link>
              {song.isExplicit && <ExplicitBadge />}
            </Stack>
            {song.artist && (
              <Link
                component={RouterLink}
                to={paths.artist(song.artist._id)}
                color="text.secondary"
                underline="hover"
                variant="body2"
                noWrap
                sx={{ display: 'block' }}
              >
                {song.artist.name}
              </Link>
            )}
          </Box>
          <WideOnly>
            {album && (
              <Link
                component={RouterLink}
                to={paths.album(album._id)}
                color="text.secondary"
                underline="hover"
                variant="body2"
                noWrap
                sx={{ display: 'block' }}
              >
                {album.title}
              </Link>
            )}
          </WideOnly>
          <Stack direction="row" sx={{ alignItems: 'center' }}>
            {renderActions?.(song)}
          </Stack>
          <WideOnly>
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
            >
              {formatDuration(song.duration)}
            </Typography>
          </WideOnly>
        </Row>
      );
    })}
  </Box>
);
