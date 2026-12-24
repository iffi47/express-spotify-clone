import { NO_LIMIT } from '@/constants/config';
import type { ListArgs, Page } from '@/types/common';

/** The backend feeds search text straight into a MongoDB regex. */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const toPage = <T>(
  items: T[],
  page: number,
  limit: number,
  totalItems: number,
): Page<T> => ({
  items,
  page,
  totalItems,
  totalPages: Math.max(1, Math.ceil(totalItems / limit)),
});

export const paginate = <T>(items: T[], { page, limit }: Pick<ListArgs, 'page' | 'limit'>) =>
  toPage(items.slice((page - 1) * limit, page * limit), page, limit, items.length);

export const matchesGenre = (genres: string | string[] | undefined, wanted: string) =>
  [genres ?? []].flat().some((genre) => genre.toLowerCase() === wanted.toLowerCase());

/** Search, page and limit, or the whole list when the client has to filter it. */
export const listParams = (args: ListArgs, searchKey = 'search', wholeList = false) => {
  const params: Record<string, string | number> = wholeList
    ? { page: 1, limit: NO_LIMIT }
    : { page: args.page, limit: args.limit };
  const search = args.search?.trim();
  if (search) params[searchKey] = escapeRegex(search);
  return params;
};

export const uniqueById = <T extends { _id: string }>(items: T[]) => [
  ...new Map(items.map((item) => [item._id, item])).values(),
];

export const uniqueSorted = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
