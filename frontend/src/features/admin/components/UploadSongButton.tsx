import UploadIcon from '@mui/icons-material/Upload';
import Button from '@mui/material/Button';
import { lazy, Suspense, useState } from 'react';
import { useSession } from '@/features/auth/hooks/useSession';

// Only admins need the form, so it stays out of the Songs page bundle.
const SongFormDialog = lazy(() =>
  import('./SongFormDialog').then((module) => ({ default: module.SongFormDialog })),
);

/** Shown to admins only: the backend refuses uploads from anyone else. */
export const UploadSongButton = () => {
  const { user } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  if (!user?.isAdmin) return null;

  return (
    <>
      <Button variant="contained" startIcon={<UploadIcon />} onClick={() => setIsOpen(true)}>
        Upload song
      </Button>
      {isOpen && (
        <Suspense>
          <SongFormDialog onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
};
