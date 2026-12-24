import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

interface FormTagsProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  suggestions: string[];
}

/** Free-text tags with suggestions. The form value is a list of strings. */
export const FormTags = <T extends FieldValues>({
  control,
  name,
  label,
  suggestions,
}: FormTagsProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  return (
    <Autocomplete
      multiple
      freeSolo
      autoSelect
      options={suggestions}
      value={field.value as string[]}
      onChange={(_, tags) => field.onChange(tags.map((tag) => tag.trim()).filter(Boolean))}
      onBlur={field.onBlur}
      renderInput={(params) => (
        <TextField
          {...params}
          inputRef={field.ref}
          label={label}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? 'Press Enter after each one.'}
        />
      )}
    />
  );
};
