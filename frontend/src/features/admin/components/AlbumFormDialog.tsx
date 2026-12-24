import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormDialog } from '@/components/forms/FormDialog';
import { FormPicker } from '@/components/forms/FormPicker';
import { FormSwitch } from '@/components/forms/FormSwitch';
import { FormTextField } from '@/components/forms/FormTextField';
import { ImageUploader } from '@/components/forms/ImageUploader/ImageUploader';
import type { Album } from '@/features/albums/albums.types';
import { useCreateAlbumMutation, useUpdateAlbumMutation } from '@/features/albums/api/albumsApi';
import { useArtistOptions } from '@/features/artists/hooks/useArtistOptions';
import { useNotify } from '@/features/notifications/useNotify';
import { toFormData } from '@/utils/formData';
import { albumSchema, newAlbumSchema, type AlbumValues } from '../admin.schemas';

interface AlbumFormDialogProps {
  album?: Album;
  onClose: () => void;
}

export const AlbumFormDialog = ({ album, onClose }: AlbumFormDialogProps) => {
  const notify = useNotify();
  const artists = useArtistOptions();
  const [create, creation] = useCreateAlbumMutation();
  const [update, updating] = useUpdateAlbumMutation();
  const { control, handleSubmit } = useForm<AlbumValues>({
    resolver: zodResolver(album ? albumSchema : newAlbumSchema),
    defaultValues: {
      title: album?.title ?? '',
      artistId: album?.artist?._id ?? '',
      releaseDate: album?.releaseDate?.slice(0, 10) ?? '',
      genre: album?.genre ?? '',
      description: album?.description ?? '',
      isExplicit: album?.isExplicit ?? false,
      coverImage: null,
    },
  });

  // Editing ignores the genre, so it is only sent for new albums.
  const save = handleSubmit(async ({ genre, ...values }) => {
    const { error } = album
      ? await update({ id: album._id, body: toFormData(values) })
      : await create(toFormData({ ...values, genre }));
    if (error) return;
    notify.success(album ? 'Album saved' : 'Album added');
    onClose();
  });

  return (
    <FormDialog
      title={album ? 'Edit album' : 'Add album'}
      submitLabel={album ? 'Save album' : 'Add album'}
      isSaving={creation.isLoading || updating.isLoading}
      error={creation.error ?? updating.error}
      onSubmit={save}
      onClose={onClose}
    >
      <FormTextField control={control} name="title" label="Title" required />
      <FormPicker control={control} name="artistId" label="Artist" required {...artists} />
      <FormTextField
        control={control}
        name="releaseDate"
        label="Release date"
        type="date"
        required
        slotProps={{ inputLabel: { shrink: true } }}
      />
      {!album && <FormTextField control={control} name="genre" label="Genre" required />}
      <FormTextField
        control={control}
        name="description"
        label="Description"
        required
        multiline
        minRows={3}
      />
      <ImageUploader
        control={control}
        name="coverImage"
        label="Choose cover"
        currentUrl={album?.coverImage}
      />
      <FormSwitch control={control} name="isExplicit" label="Explicit" />
    </FormDialog>
  );
};
