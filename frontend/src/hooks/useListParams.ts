import { useSearchParams } from 'react-router';

/** Keeps a list's search, genre and page in the URL, so back and sharing work. */
export const useListParams = () => {
  const [params, setParams] = useSearchParams();

  const update = (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: !('page' in changes && changes.page) },
    );

  return {
    search: params.get('search') ?? '',
    genre: params.get('genre') ?? '',
    page: Math.max(1, Math.floor(Number(params.get('page')) || 1)),
    setSearch: (search: string) => update({ search, page: '' }),
    setGenre: (genre: string) => update({ genre, page: '' }),
    setPage: (page: number) => update({ page: page > 1 ? String(page) : '' }),
  };
};
