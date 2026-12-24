import { ExplicitBadge } from '@/components/common/ExplicitBadge';
import { paths } from '@/constants/paths';
import { MediaCard } from '../MediaCard/MediaCard';

interface AlbumCardProps {
  id: string;
  title: string;
  image?: string;
  caption?: string;
  isExplicit?: boolean;
}

export const AlbumCard = ({ id, title, image, caption, isExplicit }: AlbumCardProps) => (
  <MediaCard
    title={title}
    subtitle={caption}
    image={image}
    href={paths.album(id)}
    badge={isExplicit && <ExplicitBadge />}
  />
);
