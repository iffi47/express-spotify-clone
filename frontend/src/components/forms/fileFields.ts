import { z } from 'zod';

/** Mirrors the backend's Multer filter and size limit. */
const MAX_BYTES = 100 * 1024 * 1024;

export const IMAGE_TYPES = ['image/jpeg', 'image/png'];
export const AUDIO_TYPES = ['audio/mpeg', 'audio/wav'];

const fileField = (types: string[], typeMessage: string) =>
  z
    .instanceof(File)
    .refine((file) => types.includes(file.type), typeMessage)
    .refine((file) => file.size <= MAX_BYTES, 'Choose a file under 100 MB.')
    .nullable();

export const imageField = fileField(IMAGE_TYPES, 'Choose a JPG or PNG image.');
export const audioField = fileField(AUDIO_TYPES, 'Choose an MP3 or WAV file.');
