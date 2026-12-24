import type { SxProps, Theme } from '@mui/material/styles';
import { Artwork } from '../Artwork/Artwork';
import { Disc, Sleeve, SleeveRoot } from './VinylSleeve.styles';

interface VinylSleeveProps {
  src?: string;
  /** Any CSS length for the side of the sleeve. */
  size: string;
  isSpinning: boolean;
  sx?: SxProps<Theme>;
}

/** Cover art with a record sliding out of it. The record turns while music plays. */
export const VinylSleeve = ({ src, size, isSpinning, sx }: VinylSleeveProps) => (
  <SleeveRoot sx={sx} style={{ '--sleeve': size } as React.CSSProperties} aria-hidden>
    <Disc isSpinning={isSpinning}>
      <Artwork src={src} isRound sx={{ width: '36%' }} />
    </Disc>
    <Sleeve>
      <Artwork src={src} sx={{ width: '100%' }} />
    </Sleeve>
  </SleeveRoot>
);
