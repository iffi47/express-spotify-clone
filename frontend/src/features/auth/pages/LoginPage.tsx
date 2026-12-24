import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormTextField } from '@/components/forms/FormTextField';
import { paths } from '@/constants/paths';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { loginSchema, type LoginValues } from '../auth.schemas';
import { AuthForm } from '../components/AuthForm';
import { useAuthActions } from '../hooks/useAuthActions';

const LoginPage = () => {
  useDocumentTitle('Log in');
  const { login } = useAuthActions();
  const [error, setError] = useState<unknown>();
  const { control, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // The guest-only route redirects as soon as the session starts.
  const submit = handleSubmit(async (values) => {
    setError(undefined);
    await login(values).catch(setError);
  });

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      isSubmitting={formState.isSubmitting}
      error={error}
      onSubmit={submit}
      alternative={{ question: 'New here?', label: 'Create an account', href: paths.register }}
    >
      <FormTextField
        control={control}
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
      />
      <FormTextField
        control={control}
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
      />
    </AuthForm>
  );
};

export default LoginPage;
