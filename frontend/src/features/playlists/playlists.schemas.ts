import { z } from 'zod';
import { imageField } from '@/components/forms/fileFields';

/** Same limits as the backend's create endpoint. */
export const playlistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Use at least 3 characters.')
    .max(50, 'Use 50 characters or fewer.'),
  description: z
    .string()
    .trim()
    .min(10, 'Use at least 10 characters.')
    .max(100, 'Use 100 characters or fewer.'),
  isPublic: z.boolean(),
  coverImage: imageField,
});

export type PlaylistValues = z.infer<typeof playlistSchema>;
