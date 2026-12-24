import { z } from 'zod';
import { imageField } from '@/components/forms/fileFields';
import { emailField, nameField, passwordField } from '@/features/auth/auth.schemas';

export const profileSchema = z.object({
  name: nameField,
  email: emailField,
  /** Blank keeps the current password. */
  password: z.union([z.literal(''), passwordField]),
  profilePicture: imageField,
});

export type ProfileValues = z.infer<typeof profileSchema>;
