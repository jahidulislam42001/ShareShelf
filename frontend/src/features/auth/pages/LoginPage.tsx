import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
import { CheckboxField, PasswordField, TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { university } from '@/shared/config/university';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { demo } from '@/shared/lib/demo';
import { AccountSwitch, useAdminSide } from '../components/AccountSwitch';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginForm } from '../schemas';

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const { state } = useLocation();
  const [admin, chooseSide] = useAdminSide();
  const [error, setError] = useState<unknown>();
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '', remember: false } });
  const demoLogin = demo.logins?.[admin ? 'admin' : 'student'];
  // GuestOnly sends the person on once the session exists.
  const submit = handleSubmit(async ({ remember, ...credentials }) => {
    setError(undefined);
    await login({ ...credentials, asAdmin: admin }, remember).catch(setError);
  });
  const signUp = <Link to={admin ? '/register?as=admin' : '/register'} state={state} className="font-semibold text-accent hover:underline">{admin ? 'Ask for access' : 'Create an account'}</Link>;
  return (
    <AuthShell title="Welcome back" headline={admin ? 'Every student checked. Every loan accounted for.' : 'Your things can earn while you’re in class.'} admin={admin}
      intro={admin ? 'Log in to look after the students and listings on ShareShelf.' : 'Log in to see your requests, loans and earnings.'} card={{ fullName: watch('email').split('@')[0] }} switchTo={<><span className="max-sm:hidden">New here? </span>{signUp}</>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <AccountSwitch label="Log in as" admin={admin} onChange={(next) => { chooseSide(next); setError(undefined); }} />
        <TextField label={admin ? 'Email' : 'University email'} type="email" autoComplete="email" placeholder={admin ? 'you@example.com' : university.emailExample} error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="current-password" placeholder="Your password" error={errors.password?.message} {...register('password')} />
        <div className="flex items-center justify-between gap-3">
          <CheckboxField label="Remember me" {...register('remember')} />
          <Link to="/forgot-password" className="text-sm font-medium text-accent hover:underline">Forgot password?</Link>
        </div>
        <FormError error={error} />
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">{admin ? 'Log in as admin' : 'Log in'}</Button>
        {demoLogin && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-brand/40 bg-brand/10 px-4 py-3.5 text-sm">
            <Sparkles size={18} className="shrink-0 text-accent" /><span className="min-w-40 flex-1">Trying the demo? Use a fictional {admin ? 'admin' : 'student'}.</span>
            <Button size="sm" variant="outline" onClick={() => reset({ ...demoLogin, remember: false })}>Fill in demo account</Button>
          </div>
        )}
        <p className="text-center text-sm text-muted">{admin ? 'Not an admin yet?' : 'New to ShareShelf?'} {signUp}</p>
        {admin && <p className="text-center text-[13px] text-muted">Student moderators log in as students.</p>}
      </form>
    </AuthShell>
  );
}
