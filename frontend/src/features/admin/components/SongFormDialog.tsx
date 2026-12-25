import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { AudioUploader } from '@/components/forms/AudioUploader/AudioUploader';
import { FormDialog } from '@/components/forms/FormDialog';
import { FormMultiPicker } from '@/components/forms/FormMultiPicker';
import { FormPicker } from '@/components/forms/FormPicker';
import { FormSwitch } from '@/components/forms/FormSwitch';
import { FormTags } from '@/components/forms/FormTags';
import { FormTextField } from '@/components/forms/FormTextField';
import { ImageUploader } from '@/components/forms/ImageUploader/ImageUploader';
import { useAlbumOptions } from '@/features/albums/hooks/useAlbumOptions';
import { useArtistOptions } from '@/features/artists/hooks/useArtistOptions';
import { useNotify } from '@/features/notifications/useNotify';
import { useCreateSongMutation, useUpdateSongMutation } from '@/features/songs/api/songsApi';
import { useSongGenres } from '@/features/songs/hooks/useSongGenres';
import type { Song } from '@/features/songs/songs.types';
import { toFormData } from '@/utils/formData';
import { newSongSchema, songSchema, type SongValues } from '../admin.schemas';

interface SongFormDialogProps {
  song?: Song;
  onClose: () => void;
}

const toNewSongBody = ({ albumId, featuredArtistIds, coverImage, ...values }: SongValues) =>
  toFormData({
    ...values,
    albumId: albumId || null,
    cover: coverImage,
    featuredArtist: featuredArtistIds.length > 0 ? JSON.stringify(featuredArtistIds) : null,
  });

export const SongFormDialog = ({ song, onClose }: SongFormDialogProps) => {
  const notify = useNotify();
  const artists = useArtistOptions();
  const albums = useAlbumOptions();
  const genres = useSongGenres();
  const [create, creation] = useCreateSongMutation();
  const [update, updating] = useUpdateSongMutation();
  const { control, handleSubmit, setValue } = useForm<SongValues>({
    resolver: zodResolver(song ? songSchema : newSongSchema),
    defaultValues: {
      title: song?.title ?? '',
      artistId: song?.artist?._id ?? '',
      albumId: '',
      genre: song?.genre ?? [],
      featuredArtistIds: song?.featuredArtists.map((artist) => artist._id) ?? [],
      isExplicit: song?.isExplicit ?? false,
      coverImage: null,
      audio: null,
      duration: '',
    },
  });

  const save = handleSubmit(async (values) => {
    const { error } = song
      ? await update({
          id: song._id,
          changes: {
            title: values.title,
            artist: values.artistId,
            genre: values.genre,
            isExplicit: values.isExplicit,
            featuredArtist: JSON.stringify(values.featuredArtistIds),
          },
        })
      : await create(toNewSongBody(values));
    if (error) return;
    notify.success(song ? 'Song saved' : 'Song uploaded');
    onClose();
  });

  return (
    <FormDialog
      title={song ? 'Edit song' : 'Upload song'}
      submitLabel={song ? 'Save song' : 'Upload song'}
      isSaving={creation.isLoading || updating.isLoading}
      error={creation.error ?? updating.error}
      onSubmit={save}
      onClose={onClose}
    >
      <FormTextField control={control} name="title" label="Title" required />
      <FormPicker control={control} name="artistId" label="Artist" required {...artists} />
      {!song && (
        <>
          <AudioUploader
            control={control}
            name="audio"
            label="Choose audio"
            onDuration={(seconds) =>
              setValue('duration', seconds ? String(seconds) : '', { shouldValidate: true })
            }
          />
          <FormTextField
            control={control}
            name="duration"
            label="Length in seconds"
            required
            helperText="Filled in from the audio file."
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          />
          <ImageUploader control={control} name="coverImage" label="Choose cover" />
          <FormPicker control={control} name="albumId" label="Album" {...albums} />
        </>
      )}
      <FormTags control={control} name="genre" label="Genres" suggestions={genres} />
      <FormMultiPicker
        control={control}
        name="featuredArtistIds"
        label="Featured artists"
        {...artists}
      />
      <FormSwitch control={control} name="isExplicit" label="Explicit" />
    </FormDialog>
  );
};
