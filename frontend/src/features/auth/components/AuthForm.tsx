import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FormEventHandler, ReactNode } from 'react';
import { Link as RouterLink, useLocation } from 'react-router';
import { ErrorState } from '@/components/feedback/ErrorState';

interface AuthFormProps {
  title: string;
  submitLabel: string;
  isSubmitting: boolean;
  error?: unknown;
  onSubmit: FormEventHandler;
  alternative: { question: string; label: string; href: string };
  children: ReactNode;
}

export const AuthForm = ({
  title,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
  alternative,
  children,
}: AuthFormProps) => {
  const { state } = useLocation();
  return (
    <Stack component="form" noValidate onSubmit={onSubmit} sx={{ gap: 2.5 }}>
      <Typography variant="h1" sx={{ fontSize: '2.25rem' }}>
        {title}
      </Typography>
      {children}
      {Boolean(error) && <ErrorState error={error} />}
      <Button type="submit" variant="contained" size="large" loading={isSubmitting}>
        {submitLabel}
      </Button>
      <Typography color="textSecondary">
        {alternative.question} {/* Carry the return address over to the other form. */}
        <Link component={RouterLink} to={alternative.href} state={state}>
          {alternative.label}
        </Link>
      </Typography>
    </Stack>
  );
};
