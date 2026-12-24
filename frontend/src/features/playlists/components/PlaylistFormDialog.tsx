import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormDialog } from '@/components/forms/FormDialog';
import { FormSwitch } from '@/components/forms/FormSwitch';
import { FormTextField } from '@/components/forms/FormTextField';
import { ImageUploader } from '@/components/forms/ImageUploader/ImageUploader';
import { useNotify } from '@/features/notifications/useNotify';
import { toFormData } from '@/utils/formData';
import { useCreatePlaylistMutation, useUpdatePlaylistMutation } from '../api/playlistsApi';
import { playlistSchema, type PlaylistValues } from '../playlists.schemas';
import type { Playlist } from '../playlists.types';

interface PlaylistFormDialogProps {
  playlist?: Playlist;
  /** Only the creator may change who can see a playlist. */
  canChangePrivacy?: boolean;
  onClose: () => void;
  onCreated?: (id: string) => void;
}

export const PlaylistFormDialog = ({
  playlist,
  canChangePrivacy = true,
  onClose,
  onCreated,
}: PlaylistFormDialogProps) => {
  const notify = useNotify();
  const [create, creation] = useCreatePlaylistMutation();
  const [update, updating] = useUpdatePlaylistMutation();
  const { control, handleSubmit } = useForm<PlaylistValues>({
    resolver: zodResolver(playlistSchema),
    defaultValues: {
      name: playlist?.name ?? '',
      description: playlist?.description ?? '',
      isPublic: playlist?.isPublic ?? true,
      coverImage: null,
    },
  });

  const save = handleSubmit(async (values) => {
    const body = toFormData(values);
    if (playlist) {
      const { error } = await update({ id: playlist._id, body });
      if (error) return;
      notify.success('Playlist saved');
    } else {
      const { data } = await create(body);
      if (!data) return;
      notify.success('Playlist created');
      onCreated?.(data.playlist._id);
    }
    onClose();
  });

  return (
    <FormDialog
      title={playlist ? 'Edit playlist' : 'New playlist'}
      submitLabel={playlist ? 'Save playlist' : 'Create playlist'}
      isSaving={creation.isLoading || updating.isLoading}
      error={creation.error ?? updating.error}
      onSubmit={save}
      onClose={onClose}
    >
      <FormTextField control={control} name="name" label="Name" required />
      <FormTextField
        control={control}
        name="description"
        label="Description"
        required
        multiline
        minRows={2}
      />
      <ImageUploader
        control={control}
        name="coverImage"
        label="Choose cover"
        currentUrl={playlist?.coverImage}
      />
      {canChangePrivacy && (
        <FormSwitch control={control} name="isPublic" label="Anyone can see this playlist" />
      )}
    </FormDialog>
  );
};
