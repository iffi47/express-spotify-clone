import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import { ErrorState } from '@/components/feedback/ErrorState';
import { FormTextField } from '@/components/forms/FormTextField';
import { ImageUploader } from '@/components/forms/ImageUploader/ImageUploader';
import { useNotify } from '@/features/notifications/useNotify';
import { toFormData } from '@/utils/formData';
import { useUpdateProfileMutation } from '../api/profileApi';
import { profileSchema, type ProfileValues } from '../profile.schemas';
import type { Profile } from '../profile.types';

export const ProfileForm = ({ profile }: { profile: Profile }) => {
  const notify = useNotify();
  const [updateProfile, { isLoading, error }] = useUpdateProfileMutation();
  const { control, handleSubmit, reset } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
      password: '',
      profilePicture: null,
    },
  });

  const save = handleSubmit(async ({ password, ...values }) => {
    const result = await updateProfile(toFormData({ ...values, password: password || null }));
    if (result.error) return;
    reset({ ...values, password: '', profilePicture: null });
    notify.success('Profile saved');
  });

  return (
    <Stack component="form" noValidate onSubmit={save} sx={{ gap: 2.5, maxWidth: 480 }}>
      <ImageUploader
        control={control}
        name="profilePicture"
        label="Choose picture"
        currentUrl={profile.profilePicture}
        isRound
      />
      <FormTextField control={control} name="name" label="Name" autoComplete="name" />
      <FormTextField
        control={control}
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
      />
      <FormTextField
        control={control}
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        helperText="Leave blank to keep your current password."
      />
      {error && <ErrorState error={error} />}
      <Button type="submit" variant="contained" loading={isLoading} sx={{ alignSelf: 'start' }}>
        Save profile
      </Button>
    </Stack>
  );
};
