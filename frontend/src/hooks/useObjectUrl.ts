import { useEffect, useState } from 'react';

/** A temporary URL for previewing a picked file, released when no longer needed. */
export const useObjectUrl = (file: File | null) => {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (!file) return;
    const next = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is an external resource tied to this effect's cleanup
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(undefined);
    };
  }, [file]);

  return url;
};
