import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormDialog } from '@/components/forms/FormDialog';
import { FormSwitch } from '@/components/forms/FormSwitch';
import { FormTags } from '@/components/forms/FormTags';
import { FormTextField } from '@/components/forms/FormTextField';
import { ImageUploader } from '@/components/forms/ImageUploader/ImageUploader';
import {
  useCreateArtistMutation,
  useUpdateArtistMutation,
} from '@/features/artists/api/artistsApi';
import type { Artist } from '@/features/artists/artists.types';
import { useArtistGenres } from '@/features/artists/hooks/useArtistOptions';
import { useNotify } from '@/features/notifications/useNotify';
import { toFormData } from '@/utils/formData';
import { artistSchema, newArtistSchema, type ArtistValues } from '../admin.schemas';

interface ArtistFormDialogProps {
  artist?: Artist;
  onClose: () => void;
}

export const ArtistFormDialog = ({ artist, onClose }: ArtistFormDialogProps) => {
  const notify = useNotify();
  const genres = useArtistGenres();
  const [create, creation] = useCreateArtistMutation();
  const [update, updating] = useUpdateArtistMutation();
  const { control, handleSubmit } = useForm<ArtistValues>({
    resolver: zodResolver(artist ? artistSchema : newArtistSchema),
    defaultValues: {
      name: artist?.name ?? '',
      bio: artist?.bio ?? '',
      genres: artist?.genres ?? [],
      isVerified: artist?.isVerified ?? true,
      image: null,
    },
  });

  // Creating always verifies the artist, and editing ignores genres.
  const save = handleSubmit(async ({ genres: chosenGenres, isVerified, ...values }) => {
    const { error } = artist
      ? await update({ id: artist._id, body: toFormData({ ...values, isVerified }) })
      : await create(toFormData({ ...values, genres: JSON.stringify(chosenGenres) }));
    if (error) return;
    notify.success(artist ? 'Artist saved' : 'Artist added');
    onClose();
  });

  return (
    <FormDialog
      title={artist ? 'Edit artist' : 'Add artist'}
      submitLabel={artist ? 'Save artist' : 'Add artist'}
      isSaving={creation.isLoading || updating.isLoading}
      error={creation.error ?? updating.error}
      onSubmit={save}
      onClose={onClose}
    >
      <FormTextField control={control} name="name" label="Name" required />
      <FormTextField
        control={control}
        name="bio"
        label="Biography"
        required
        multiline
        minRows={3}
      />
      {!artist && <FormTags control={control} name="genres" label="Genres" suggestions={genres} />}
      <ImageUploader
        control={control}
        name="image"
        label="Choose photo"
        currentUrl={artist?.image}
        isRound
      />
      {artist && <FormSwitch control={control} name="isVerified" label="Verified artist" />}
    </FormDialog>
  );
};
