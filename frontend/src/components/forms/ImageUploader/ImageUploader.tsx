import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Artwork } from '@/components/common/Artwork/Artwork';
import { useObjectUrl } from '@/hooks/useObjectUrl';
import { FilePickerButton } from '../FilePickerButton';
import { IMAGE_TYPES } from '../fileFields';

interface ImageUploaderProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  currentUrl?: string;
  isRound?: boolean;
}

export const ImageUploader = <T extends FieldValues>({
  control,
  name,
  label,
  currentUrl,
  isRound,
}: ImageUploaderProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  const file = field.value as File | null;
  const preview = useObjectUrl(file);

  return (
    <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
      <Artwork src={preview ?? currentUrl} isRound={isRound} sx={{ width: 88 }} />
      <Box>
        <FilePickerButton
          label={label}
          accept={IMAGE_TYPES}
          inputRef={field.ref}
          onPick={field.onChange}
          onBlur={field.onBlur}
        />
        {file && (
          <Button color="inherit" onClick={() => field.onChange(null)}>
            Undo
          </Button>
        )}
        <FormHelperText error={Boolean(fieldState.error)}>
          {fieldState.error?.message ?? file?.name ?? 'JPG or PNG'}
        </FormHelperText>
      </Box>
    </Stack>
  );
};
