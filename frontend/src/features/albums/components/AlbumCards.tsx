import { AlbumCard } from '@/components/cards/AlbumCard/AlbumCard';
import { CardGrid } from '@/components/common/CardGrid';
import { formatYear } from '@/utils/format';
import type { Album } from '../albums.types';

interface AlbumCardsProps {
  albums: Album[];
  caption?: 'artist' | 'year';
}

export const AlbumCards = ({ albums, caption = 'artist' }: AlbumCardsProps) => (
  <CardGrid>
    {albums.map((album) => (
      <AlbumCard
        key={album._id}
        id={album._id}
        title={album.title}
        image={album.coverImage}
        isExplicit={album.isExplicit}
        caption={caption === 'year' ? formatYear(album.releaseDate) : album.artist?.name}
      />
    ))}
  </CardGrid>
);
