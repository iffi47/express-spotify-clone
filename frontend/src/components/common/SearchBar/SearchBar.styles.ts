import { styled } from '@mui/material/styles';
import TextField from '@mui/material/TextField';

export const SearchField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 999,
    backgroundColor: theme.palette.background.paper,
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
}));
