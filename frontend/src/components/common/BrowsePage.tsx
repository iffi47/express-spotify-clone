import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { GenreFilter } from '@/components/forms/GenreFilter';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { useListParams } from '@/hooks/useListParams';
import type { Page } from '@/types/common';
import { PageHeader } from './PageHeader';
import { PaginationBar } from './PaginationBar';
import { SearchBar } from './SearchBar/SearchBar';

interface BrowsePageProps<T> {
  title: string;
  searchLabel: string;
  list: ReturnType<typeof useListParams>;
  genres?: string[];
  query: { data?: Page<T>; isLoading: boolean; error?: unknown; refetch: () => unknown };
  skeleton: 'cards' | 'rows';
  emptyTitle: string;
  actions?: ReactNode;
  children: (items: T[]) => ReactNode;
}

/** Searchable, filterable, paginated list. Each feature supplies how items look. */
export const BrowsePage = <T,>({
  title,
  searchLabel,
  list,
  genres,
  query,
  skeleton,
  emptyTitle,
  actions,
  children,
}: BrowsePageProps<T>) => {
  useDocumentTitle(title);
  const { data, isLoading, error, refetch } = query;
  const isFiltered = Boolean(list.search || list.genre);

  return (
    <>
      <PageHeader
        title={title}
        actions={
          <>
            <Box sx={{ width: { xs: '100%', sm: 260 } }}>
              <SearchBar label={searchLabel} value={list.search} onSearch={list.setSearch} />
            </Box>
            {genres && <GenreFilter genres={genres} value={list.genre} onChange={list.setGenre} />}
            {actions}
          </>
        }
      />
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={data?.items.length === 0}
        loading={<SkeletonLoader variant={skeleton} count={12} />}
        empty={
          <EmptyState
            title={isFiltered ? 'No matches' : emptyTitle}
            hint={isFiltered ? 'Try a different search or genre.' : undefined}
          />
        }
      >
        {data && children(data.items)}
      </QueryState>
      <PaginationBar page={list.page} totalPages={data?.totalPages ?? 1} onChange={list.setPage} />
    </>
  );
};
