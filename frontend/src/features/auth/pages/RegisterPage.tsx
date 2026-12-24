import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormTextField } from '@/components/forms/FormTextField';
import { paths } from '@/constants/paths';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { registerSchema, type RegisterValues } from '../auth.schemas';
import { AuthForm } from '../components/AuthForm';
import { useAuthActions } from '../hooks/useAuthActions';

const RegisterPage = () => {
  useDocumentTitle('Create an account');
  const { register } = useAuthActions();
  const [error, setError] = useState<unknown>();
  const { control, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const submit = handleSubmit(async (values) => {
    setError(undefined);
    await register(values).catch(setError);
  });

  return (
    <AuthForm
      title="Create an account"
      submitLabel="Create account"
      isSubmitting={formState.isSubmitting}
      error={error}
      onSubmit={submit}
      alternative={{ question: 'Already have an account?', label: 'Log in', href: paths.login }}
    >
      <FormTextField control={control} name="name" label="Name" autoComplete="name" />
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
        autoComplete="new-password"
        helperText="At least 6 characters."
      />
      <FormTextField
        control={control}
        name="confirmPassword"
        label="Repeat password"
        type="password"
        autoComplete="new-password"
      />
    </AuthForm>
  );
};

export default RegisterPage;
