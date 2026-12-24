import { zodResolver } from '@hookform/resolvers/zod';
import { GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
import { CheckboxField, PasswordField, TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { university } from '@/shared/config/university';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { demo } from '@/shared/lib/demo';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginForm } from '../schemas';

const sides = [
  { staff: false, label: 'As student', icon: <GraduationCap size={18} /> },
  { staff: true, label: 'As staff', icon: <ShieldCheck size={18} /> },
];
export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = (state as { from?: string } | null)?.from;
  const [staff, setStaff] = useState(false);
  const [error, setError] = useState<unknown>();
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '', remember: false } });
  const demoLogin = demo.logins?.[staff ? 'staff' : 'student'];
  // GuestOnly sends the person on once the session exists. Staff start at their reviews.
  const submit = handleSubmit(async ({ remember, ...credentials }) => {
    setError(undefined);
    if (staff && !from) await navigate('.', { replace: true, state: { from: '/moderation' } });
    await login(credentials, remember).catch(setError);
  });
  const signUp = <Link to="/register" state={state} className="font-semibold text-accent hover:underline">Create an account</Link>;
  return (
    <AuthShell title="Welcome back" headline={staff ? 'Every student checked. Every loan accounted for.' : 'Your things can earn while you’re in class.'} staff={staff}
      intro={staff ? 'For moderators and administrators.' : 'Log in to see your requests, loans and earnings.'} card={{ fullName: watch('email').split('@')[0] }} switchTo={<><span className="max-sm:hidden">New here? </span>{signUp}</>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div role="group" aria-label="Log in as" className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-2 p-1">
          {sides.map((s) => <button key={s.label} type="button" aria-pressed={s.staff === staff} onClick={() => { setStaff(s.staff); setError(undefined); }} className={`flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${s.staff === staff ? 'bg-cta text-on-brand' : 'text-muted hover:text-text'}`}>{s.icon}{s.label}</button>)}
        </div>
        <TextField label={staff ? 'Email' : 'University email'} type="email" autoComplete="email" placeholder={staff ? undefined : university.emailExample} error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="current-password" placeholder="Your password" error={errors.password?.message} {...register('password')} />
        <div className="flex items-center justify-between gap-3">
          <CheckboxField label="Remember me" {...register('remember')} />
          <Link to="/forgot-password" className="text-sm font-medium text-accent hover:underline">Forgot password?</Link>
        </div>
        <FormError error={error} />
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Log in</Button>
        {demoLogin && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-brand/40 bg-brand/10 px-4 py-3.5 text-sm">
            <Sparkles size={18} className="shrink-0 text-accent" /><span className="min-w-40 flex-1">Trying the demo? Use a fictional {staff ? 'administrator' : 'student'}.</span>
            <Button size="sm" variant="outline" onClick={() => reset({ ...demoLogin, remember: false })}>Fill in demo account</Button>
          </div>
        )}
        <p className="text-center text-sm text-muted">New to ShareShelf? {signUp}</p>
      </form>
    </AuthShell>
  );
}
