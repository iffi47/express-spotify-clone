import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { paths } from '@/constants/paths';
import { MediaCard } from '../MediaCard/MediaCard';

interface ArtistCardProps {
  id: string;
  name: string;
  image?: string;
  caption?: string;
  isVerified?: boolean;
}

export const ArtistCard = ({ id, name, image, caption, isVerified }: ArtistCardProps) => (
  <MediaCard
    title={name}
    subtitle={caption}
    image={image}
    href={paths.artist(id)}
    isRound
    badge={isVerified && <VerifiedBadge />}
  />
);
