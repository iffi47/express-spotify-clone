import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import type { SelectOption } from '@/types/common';

interface FormMultiPickerProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: SelectOption[];
  isLoading?: boolean;
}

/** Searchable multiple choice. The form value is a list of option ids. */
export const FormMultiPicker = <T extends FieldValues>({
  control,
  name,
  label,
  options,
  isLoading,
}: FormMultiPickerProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  const selectedIds: string[] = field.value;
  return (
    <Autocomplete
      multiple
      options={options}
      loading={isLoading}
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      value={options.filter((option) => selectedIds.includes(option.id))}
      onChange={(_, selected) => field.onChange(selected.map((option) => option.id))}
      onBlur={field.onBlur}
      renderInput={(params) => (
        <TextField
          {...params}
          inputRef={field.ref}
          label={label}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
        />
      )}
    />
  );
};
