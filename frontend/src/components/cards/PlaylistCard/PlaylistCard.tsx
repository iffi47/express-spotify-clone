import LockIcon from '@mui/icons-material/Lock';
import { paths } from '@/constants/paths';
import { MediaCard } from '../MediaCard/MediaCard';

interface PlaylistCardProps {
  id: string;
  name: string;
  image?: string;
  caption?: string;
  isPrivate?: boolean;
}

export const PlaylistCard = ({ id, name, image, caption, isPrivate }: PlaylistCardProps) => (
  <MediaCard
    title={name}
    subtitle={caption}
    image={image}
    href={paths.playlist(id)}
    badge={
      isPrivate && <LockIcon titleAccess="Private" sx={{ fontSize: 15, color: 'text.secondary' }} />
    }
  />
);
