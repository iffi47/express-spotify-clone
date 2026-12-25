import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { useState, type ReactNode } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { PaginationBar } from '@/components/common/PaginationBar';
import { SearchBar } from '@/components/common/SearchBar/SearchBar';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { DataTable, type Column } from '@/components/tables/DataTable';
import { useNotify } from '@/features/notifications/useNotify';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { useListParams } from '@/hooks/useListParams';
import type { Page } from '@/types/common';

interface AdminResourceProps<T> {
  title: string;
  /** Lower-case singular, such as "song". */
  noun: string;
  addLabel?: string;
  list: ReturnType<typeof useListParams>;
  query: { data?: Page<T>; isLoading: boolean; error?: unknown; refetch: () => unknown };
  columns: Column<T>[];
  getName: (item: T) => string;
  deleteWarning: string;
  onDelete: (item: T) => Promise<unknown>;
  /** Renders the create form when `item` is undefined, otherwise the edit form. */
  renderForm: (item: T | undefined, close: () => void) => ReactNode;
  renderExtraActions?: (item: T) => ReactNode;
}

type OpenForm<T> = { item?: T } | null;

/** The shared table, search, forms and delete flow behind each admin page. */
export const AdminResource = <T extends { _id: string }>({
  title,
  noun,
  addLabel = `Add ${noun}`,
  list,
  query,
  columns,
  getName,
  deleteWarning,
  onDelete,
  renderForm,
  renderExtraActions,
}: AdminResourceProps<T>) => {
  useDocumentTitle(`Manage ${title.toLowerCase()}`);
  const notify = useNotify();
  const [form, setForm] = useState<OpenForm<T>>(null);
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { data, isLoading, error, refetch } = query;

  const confirmDelete = async (item: T) => {
    setIsDeleting(true);
    try {
      await onDelete(item);
      notify.success(`Deleted "${getName(item)}"`);
      // Step back when the last row of a page goes.
      if (data?.items.length === 1 && list.page > 1) list.setPage(list.page - 1);
    } catch (failure) {
      notify.error(failure);
    } finally {
      setIsDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <PageHeader
        title={title}
        actions={
          <>
            <Box sx={{ width: { xs: '100%', sm: 260 } }}>
              <SearchBar
                label={`Search ${title.toLowerCase()}`}
                value={list.search}
                onSearch={list.setSearch}
              />
            </Box>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setForm({})}>
              {addLabel}
            </Button>
          </>
        }
      />
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={data?.items.length === 0}
        loading={<SkeletonLoader variant="rows" count={8} />}
        empty={
          <EmptyState
            title={list.search ? 'No matches' : `No ${title.toLowerCase()} yet`}
            hint={list.search ? 'Try a different search.' : `Add the first ${noun} to get started.`}
          />
        }
      >
        <DataTable
          label={title}
          columns={columns}
          rows={data?.items ?? []}
          renderActions={(item) => (
            <>
              {renderExtraActions?.(item)}
              <IconButton aria-label={`Edit ${getName(item)}`} onClick={() => setForm({ item })}>
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label={`Delete ${getName(item)}`} onClick={() => setToDelete(item)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </>
          )}
        />
      </QueryState>
      <PaginationBar page={list.page} totalPages={data?.totalPages ?? 1} onChange={list.setPage} />
      {form && renderForm(form.item, () => setForm(null))}
      {toDelete && (
        <ConfirmationDialog
          title={`Delete “${getName(toDelete)}”?`}
          message={deleteWarning}
          confirmLabel={`Delete ${noun}`}
          isBusy={isDeleting}
          onConfirm={() => void confirmDelete(toDelete)}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
};
