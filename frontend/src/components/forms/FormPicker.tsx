import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import type { SelectOption } from '@/types/common';

interface FormPickerProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: SelectOption[];
  isLoading?: boolean;
  required?: boolean;
  helperText?: string;
}

/** Searchable single choice. The form value is the option id, or ''. */
export const FormPicker = <T extends FieldValues>({
  control,
  name,
  label,
  options,
  isLoading,
  required,
  helperText,
}: FormPickerProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  return (
    <Autocomplete
      options={options}
      loading={isLoading}
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      value={options.find((option) => option.id === field.value) ?? null}
      onChange={(_, option) => field.onChange(option?.id ?? '')}
      onBlur={field.onBlur}
      renderInput={(params) => (
        <TextField
          {...params}
          inputRef={field.ref}
          label={label}
          required={required}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? helperText}
        />
      )}
    />
  );
};
