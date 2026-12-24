import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';

interface GenreFilterProps {
  genres: string[];
  value: string;
  onChange: (genre: string) => void;
}

export const GenreFilter = ({ genres, value, onChange }: GenreFilterProps) => (
  <Autocomplete
    size="small"
    options={value && !genres.includes(value) ? [value, ...genres] : genres}
    value={value || null}
    onChange={(_, genre) => onChange(genre ?? '')}
    renderInput={(params) => <TextField {...params} label="Genre" />}
    sx={{ width: 180 }}
  />
);
