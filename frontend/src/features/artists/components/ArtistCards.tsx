import { ArtistCard } from '@/components/cards/ArtistCard/ArtistCard';
import { CardGrid } from '@/components/common/CardGrid';
import type { ArtistRef } from '@/types/common';
import { formatCount } from '@/utils/format';

interface ArtistCardsProps {
  artists: (ArtistRef & { followers?: number; isVerified?: boolean })[];
}

export const ArtistCards = ({ artists }: ArtistCardsProps) => (
  <CardGrid>
    {artists.map(({ _id, name, image, followers, isVerified }) => (
      <ArtistCard
        key={_id}
        id={_id}
        name={name}
        image={image}
        isVerified={isVerified}
        caption={followers === undefined ? undefined : formatCount(followers, 'follower')}
      />
    ))}
  </CardGrid>
);
