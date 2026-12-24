import AlbumIcon from '@mui/icons-material/Album';
import type { SxProps, Theme } from '@mui/material/styles';
import { useState } from 'react';
import { ArtworkFrame } from './Artwork.styles';

interface ArtworkProps {
  src?: string;
  /** Leave empty when the title is shown beside the image. */
  alt?: string;
  isRound?: boolean;
  sx?: SxProps<Theme>;
}

export const Artwork = ({ src, alt = '', isRound, sx }: ArtworkProps) => {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <ArtworkFrame isRound={isRound} sx={sx}>
      {src && src !== failedSrc ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
      ) : (
        <AlbumIcon aria-hidden sx={{ width: '40%', height: '40%', opacity: 0.6 }} />
      )}
    </ArtworkFrame>
  );
};
