import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { CardGrid } from '@/components/common/CardGrid';

interface SkeletonLoaderProps {
  variant: 'cards' | 'rows';
  count?: number;
  isRound?: boolean;
}

export const SkeletonLoader = ({ variant, count = 6, isRound }: SkeletonLoaderProps) => {
  const slots = Array.from({ length: count }, (_, index) => index);
  return (
    <Box role="status" aria-label="Loading">
      {variant === 'rows' ? (
        slots.map((slot) => <Skeleton key={slot} height={56} sx={{ transform: 'none', mb: 1 }} />)
      ) : (
        <CardGrid>
          {slots.map((slot) => (
            <div key={slot}>
              <Skeleton
                variant={isRound ? 'circular' : 'rounded'}
                width="100%"
                sx={{ aspectRatio: '1', height: 'auto', mb: 1 }}
              />
              <Skeleton width="80%" />
              <Skeleton width="50%" />
            </div>
          ))}
        </CardGrid>
      )}
    </Box>
  );
};
