import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import RemoveIcon from '@mui/icons-material/PlaylistRemove';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useState } from 'react';
import { useParams } from 'react-router';
import { DetailHeader } from '@/components/common/DetailHeader';
import { PlayButton } from '@/components/common/PlayButton';
import { VinylSleeve } from '@/components/common/VinylSleeve/VinylSleeve';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { useSession } from '@/features/auth/hooks/useSession';
import { useNotify } from '@/features/notifications/useNotify';
import { useSongPlayback } from '@/features/player/hooks/useSongPlayback';
import { PlayableSongList } from '@/features/songs/components/PlayableSongList';
import { useSongsByIds } from '@/features/songs/hooks/useSongLookup';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatCount } from '@/utils/format';
import { useRemoveSongFromPlaylistMutation } from '../api/playlistsApi';
import { CollaboratorsSection } from '../components/CollaboratorsSection';
import { DeletePlaylistButton } from '../components/DeletePlaylistButton';
import { FollowPlaylistButton } from '../components/FollowPlaylistButton';
import { PlaylistFormDialog } from '../components/PlaylistFormDialog';
import { usePlaylistDetails } from '../hooks/usePlaylistDetails';
import type { Playlist } from '../playlists.types';

const PlaylistView = ({ playlist }: { playlist: Playlist }) => {
  const { user } = useSession();
  const notify = useNotify();
  const [isEditing, setIsEditing] = useState(false);
  const { songs, isLoading, error, refetch } = useSongsByIds(playlist.songs);
  const { isListPlaying, toggleList } = useSongPlayback(songs);
  const [removeSong, { isLoading: isRemoving }] = useRemoveSongFromPlaylistMutation();
  useDocumentTitle(playlist.name);

  const isCreator = Boolean(user && playlist.creator?._id === user._id);
  const canEdit =
    isCreator || playlist.collaborators.some((collaborator) => collaborator._id === user?._id);

  const remove = async (songId: string, title: string) => {
    try {
      await removeSong({ id: playlist._id, songId }).unwrap();
      notify.success(`Removed "${title}" from the playlist`);
    } catch (failure) {
      notify.error(failure);
    }
  };

  return (
    <>
      <DetailHeader
        title={playlist.name}
        badge={!playlist.isPublic && <LockIcon titleAccess="Private" />}
        artwork={
          <VinylSleeve
            src={playlist.coverImage}
            size="clamp(180px, 22vw, 260px)"
            isSpinning={isListPlaying}
          />
        }
        meta={
          <>
            {playlist.creator && <span>By {playlist.creator.name}</span>}
            <span>{formatCount(songs.length, 'song')}</span>
            <span>{formatCount(playlist.followers, 'follower')}</span>
          </>
        }
        description={playlist.description}
        actions={
          <>
            {songs.length > 0 && (
              <PlayButton
                label={playlist.name}
                size="large"
                isPlaying={isListPlaying}
                onToggle={toggleList}
              />
            )}
            {!isCreator && <FollowPlaylistButton playlistId={playlist._id} />}
            {canEdit && (
              <Tooltip title="Edit playlist">
                <IconButton aria-label="Edit playlist" onClick={() => setIsEditing(true)}>
                  <EditIcon />
                </IconButton>
              </Tooltip>
            )}
            {isCreator && <DeletePlaylistButton playlist={playlist} />}
          </>
        }
      />
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={songs.length === 0}
        loading={<SkeletonLoader variant="rows" />}
        empty={
          <EmptyState
            title="This playlist is empty"
            hint={
              canEdit ? 'Open the menu beside any song and choose “Add to playlist”.' : undefined
            }
          />
        }
      >
        <PlayableSongList
          songs={songs}
          label={`Songs in ${playlist.name}`}
          renderExtraAction={(song) =>
            canEdit && (
              <IconButton
                size="small"
                aria-label={`Remove ${song.title} from this playlist`}
                disabled={isRemoving}
                onClick={() => void remove(song._id, song.title)}
                sx={{ color: 'text.secondary' }}
              >
                <RemoveIcon fontSize="small" />
              </IconButton>
            )
          }
        />
      </QueryState>
      <CollaboratorsSection
        playlistId={playlist._id}
        collaborators={playlist.collaborators}
        canManage={isCreator}
      />
      {isEditing && (
        <PlaylistFormDialog
          playlist={playlist}
          canChangePrivacy={isCreator}
          onClose={() => setIsEditing(false)}
        />
      )}
    </>
  );
};

const PlaylistPage = () => {
  const { playlistId = '' } = useParams();
  const { playlist, isLoading, error, refetch } = usePlaylistDetails(playlistId);

  return (
    <QueryState
      isLoading={isLoading}
      error={playlist ? undefined : error}
      onRetry={refetch}
      loading={<LoadingSpinner />}
    >
      {playlist && <PlaylistView key={playlist._id} playlist={playlist} />}
    </QueryState>
  );
};

export default PlaylistPage;
