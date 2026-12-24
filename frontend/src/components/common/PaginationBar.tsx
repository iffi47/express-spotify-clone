import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export const PaginationBar = ({ page, totalPages, onChange }: PaginationBarProps) =>
  totalPages > 1 && (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
      <Pagination
        color="primary"
        page={page}
        count={totalPages}
        onChange={(_, next) => onChange(next)}
      />
    </Box>
  );
