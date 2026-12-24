import { ExplicitBadge } from '@/components/common/ExplicitBadge';
import { paths } from '@/constants/paths';
import { MediaCard } from '../MediaCard/MediaCard';
import type { SongCardProps } from './SongCard.types';

export const SongCard = ({ id, title, artistName, image, isExplicit, play }: SongCardProps) => (
  <MediaCard
    title={title}
    subtitle={artistName}
    image={image}
    href={paths.song(id)}
    badge={isExplicit && <ExplicitBadge />}
    play={play}
  />
);
