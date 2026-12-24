import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { Artwork } from '@/components/common/Artwork/Artwork';
import { PlayButton } from '@/components/common/PlayButton';
import { CardRoot, PlaySlot } from './MediaCard.styles';
import type { MediaCardProps } from './MediaCard.types';

/** Shared base for the song, artist, album and playlist cards. */
export const MediaCard = ({
  title,
  subtitle,
  image,
  href,
  isRound,
  badge,
  play,
}: MediaCardProps) => (
  <CardRoot>
    <Box sx={{ position: 'relative', mb: 1.25 }}>
      <RouterLink to={href} tabIndex={-1} aria-hidden>
        <Artwork src={image} isRound={isRound} sx={{ width: '100%' }} />
      </RouterLink>
      {play && (
        <PlaySlot className={`media-card-play${play.isPlaying ? ' is-active' : ''}`}>
          <PlayButton label={title} size="medium" {...play} />
        </PlaySlot>
      )}
    </Box>
    <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
      <Link component={RouterLink} to={href} color="inherit" underline="hover" noWrap>
        <Typography component="span" variant="subtitle1">
          {title}
        </Typography>
      </Link>
      {badge}
    </Stack>
    {subtitle && (
      <Typography variant="body2" color="textSecondary" noWrap>
        {subtitle}
      </Typography>
    )}
  </CardRoot>
);
