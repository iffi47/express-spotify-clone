import type { ReactNode } from 'react';
import { Section } from '@/components/common/Section';
import { QueryState } from '@/components/feedback/QueryState';
import { SkeletonLoader } from '@/components/feedback/SkeletonLoader';
import { SHELF_SIZE } from '@/constants/config';

interface ShelfProps<T> {
  title: string;
  moreHref?: string;
  items?: T[];
  isLoading: boolean;
  error?: unknown;
  onRetry: () => void;
  isRound?: boolean;
  children: (items: T[]) => ReactNode;
}

/** One titled row of cards. Disappears when there is nothing to show. */
export const Shelf = <T,>({
  title,
  moreHref,
  items = [],
  isLoading,
  error,
  onRetry,
  isRound,
  children,
}: ShelfProps<T>) => {
  if (!isLoading && !error && items.length === 0) return null;
  return (
    <Section title={title} moreHref={moreHref}>
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        loading={<SkeletonLoader variant="cards" count={SHELF_SIZE} isRound={isRound} />}
      >
        {children(items)}
      </QueryState>
    </Section>
  );
};
