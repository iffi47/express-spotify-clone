import dayjs from 'dayjs';

export const formatDuration = (seconds: number | undefined) => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds ?? 0)) : 0;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

export const formatDate = (date: string | undefined) =>
  date && dayjs(date).isValid() ? dayjs(date).format('D MMMM YYYY') : '';

export const formatYear = (date: string | undefined) =>
  date && dayjs(date).isValid() ? dayjs(date).format('YYYY') : '';

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export const formatCount = (count: number | undefined, singular: string) =>
  `${compact.format(count ?? 0)} ${count === 1 ? singular : `${singular}s`}`;
