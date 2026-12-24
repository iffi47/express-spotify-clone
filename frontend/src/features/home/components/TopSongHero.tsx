import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { PlayButton } from '@/components/common/PlayButton';
import { VinylSleeve } from '@/components/common/VinylSleeve/VinylSleeve';
import { paths } from '@/constants/paths';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { songCover } from '@/features/songs/songCover';
import type { Song } from '@/features/songs/songs.types';
import { formatCount } from '@/utils/format';

/** Leads the home page with the most played song. Playing it queues the whole chart. */
export const TopSongHero = ({ songs }: { songs: Song[] }) => {
  const { activeSongId, isPlaying, toggleAt } = useSongPlayback(songs);
  const [song] = songs;
  if (!song) return null;
  const isHeroPlaying = isPlaying && activeSongId === song._id;

  return (
    <Stack
      component="section"
      aria-label="Most played song"
      direction={{ xs: 'column', md: 'row' }}
      sx={{
        gap: { xs: 3, md: 6 },
        alignItems: { md: 'center' },
        mb: 7,
        p: { xs: 2.5, md: 5 },
        borderRadius: 3,
        bgcolor: '#33285e',
      }}
    >
      <VinylSleeve
        src={songCover(song)}
        size="clamp(180px, 26vw, 320px)"
        isSpinning={isHeroPlaying}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
          <Link component={RouterLink} to={paths.song(song._id)} color="inherit" underline="none">
            {song.title}
          </Link>
        </Typography>
        <Typography sx={{ mt: 1.5, mb: 3, fontSize: '1.125rem' }}>
          {song.artist?.name} has the most played song here, with {formatCount(song.plays, 'play')}.
        </Typography>
        <PlayButton
          label={song.title}
          size="large"
          isPlaying={isHeroPlaying}
          onToggle={() => toggleAt(0)}
        />
      </Box>
    </Stack>
  );
};
