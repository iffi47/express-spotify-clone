import { CardGrid } from '@/components/common/CardGrid';
import { PlaylistCard } from '@/components/cards/PlaylistCard/PlaylistCard';

interface PlaylistCardsProps {
  playlists: {
    _id: string;
    name: string;
    coverImage?: string;
    creator?: { name: string } | null;
    isPublic?: boolean;
  }[];
}

export const PlaylistCards = ({ playlists }: PlaylistCardsProps) => (
  <CardGrid>
    {playlists.map(({ _id, name, coverImage, creator, isPublic }) => (
      <PlaylistCard
        key={_id}
        id={_id}
        name={name}
        image={coverImage}
        caption={creator ? `By ${creator.name}` : undefined}
        isPrivate={isPublic === false}
      />
    ))}
  </CardGrid>
);
