import { z } from 'zod';
import { audioField, imageField } from '@/components/forms/fileFields';

const artistId = z.string().min(1, 'Choose an artist.');

export const songSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title.'),
  artistId,
  albumId: z.string(),
  genre: z.array(z.string()),
  featuredArtistIds: z.array(z.string()),
  isExplicit: z.boolean(),
  coverImage: imageField,
  audio: audioField,
  duration: z.string(),
});

/** A new song also needs its audio file and length. */
export const newSongSchema = songSchema.extend({
  audio: audioField.refine((file) => file !== null, 'Choose an audio file.'),
  duration: z.string().regex(/^[1-9]\d*$/, 'Enter the length in whole seconds.'),
});

export type SongValues = z.infer<typeof songSchema>;

export const artistSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.'),
  bio: z.string().trim().min(1, 'Enter a biography.'),
  genres: z.array(z.string()),
  isVerified: z.boolean(),
  image: imageField,
});

export const newArtistSchema = artistSchema.extend({
  genres: z.array(z.string()).min(1, 'Add at least one genre.'),
});

export type ArtistValues = z.infer<typeof artistSchema>;

/** Same limits as the backend's create endpoint. */
export const albumSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Use at least 5 characters.')
    .max(50, 'Use 50 characters or fewer.'),
  artistId,
  releaseDate: z.string().min(1, 'Choose a release date.'),
  genre: z.string().trim(),
  description: z
    .string()
    .trim()
    .min(10, 'Use at least 10 characters.')
    .max(300, 'Use 300 characters or fewer.'),
  isExplicit: z.boolean(),
  coverImage: imageField,
});

export const newAlbumSchema = albumSchema.extend({
  genre: z.string().trim().min(1, 'Enter a genre.'),
});

export type AlbumValues = z.infer<typeof albumSchema>;
