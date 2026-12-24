import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { FilePickerButton } from '../FilePickerButton';
import { AUDIO_TYPES } from '../fileFields';
import { readAudioDuration } from './readAudioDuration';

interface AudioUploaderProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** Called with the length in seconds, or null when it can't be read. */
  onDuration: (seconds: number | null) => void;
}

export const AudioUploader = <T extends FieldValues>({
  control,
  name,
  label,
  onDuration,
}: AudioUploaderProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  const file = field.value as File | null;

  const pick = async (picked: File) => {
    field.onChange(picked);
    onDuration(await readAudioDuration(picked));
  };

  return (
    <Box>
      <FilePickerButton
        label={label}
        accept={AUDIO_TYPES}
        inputRef={field.ref}
        onPick={(picked) => void pick(picked)}
        onBlur={field.onBlur}
      />
      <FormHelperText error={Boolean(fieldState.error)}>
        {fieldState.error?.message ?? file?.name ?? 'MP3 or WAV, up to 100 MB'}
      </FormHelperText>
    </Box>
  );
};
