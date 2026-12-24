import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
import { CheckboxField, PasswordField, TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginForm } from '../schemas';

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const { state } = useLocation();
  const [error, setError] = useState<unknown>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '', remember: false } });
  // GuestOnly sends the person on once the session exists.
  const submit = handleSubmit(async ({ remember, ...credentials }) => {
    setError(undefined);
    await login(credentials, remember).catch(setError);
  });
  return (
    <AuthShell title="Welcome back" intro="Log in to see your requests, loans and earnings." headline="Your things can earn while you’re not using them.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex items-center justify-between gap-3">
          <CheckboxField label="Remember me" {...register('remember')} />
          <Link to="/forgot-password" className="text-sm font-medium text-accent hover:underline">Forgot password?</Link>
        </div>
        <FormError error={error} />
        <Button type="submit" loading={isSubmitting} className="w-full">Log in</Button>
        <p className="text-center text-sm text-muted">New to ShareShelf? <Link to="/register" state={state} className="font-semibold text-accent hover:underline">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}
