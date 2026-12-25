import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/shared/components/Button';
import { PasswordField, TextAreaField, TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { applyFieldErrors } from '@/shared/lib/fieldErrors';
import { authApi } from '../api/authApi';
import { AuthShell } from '../components/AuthShell';
import { PasswordStrength } from '../components/PasswordStrength';
import { adminRequestSchema, type AdminRequestForm } from '../schemas';

/** The admin side of the sign up page. It sends a request, and an administrator decides about it. */
export function AdminRequest({ accountSwitch }: { accountSwitch: ReactNode }) {
  const { register, handleSubmit, setError, watch, formState: { errors } } = useForm<AdminRequestForm>({
    resolver: zodResolver(adminRequestSchema), defaultValues: { fullName: '', email: '', position: '', reason: '', password: '', confirmPassword: '' },
  });
  const ask = useApiMutation(authApi.requestAdmin, { toastError: false });
  const submit = handleSubmit(({ confirmPassword: _confirm, ...body }) => ask.mutate(body, { onError: (e) => applyFieldErrors(e, setError, ['fullName', 'email', 'position', 'reason', 'password']) }));
  const { fullName, position, password } = watch();
  const card = { fullName, department: position };
  const headline = 'Keep every loan fair, and every student safe.';
  const logIn = <Link to="/login?as=admin" className="font-semibold text-accent hover:underline">Log in</Link>;

  if (ask.data) {
    return (
      <AuthShell admin title="Request sent" headline={headline} card={card}>
        <ol className="space-y-4">
          {[<>Open the link we sent to <strong className="text-text">{ask.data.email}</strong> to confirm your address.</>, 'An administrator reads your request.', 'We email you the answer. After a yes, you can log in as admin.'].map((step, i) => (
            <li key={i} className="flex gap-3.5 text-muted"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/12 text-sm font-bold text-accent">{i + 1}</span><span>{step}</span></li>
          ))}
        </ol>
        <ButtonLink to="/" size="lg" variant="outline" className="mt-7 w-full">Back to the home page</ButtonLink>
      </AuthShell>
    );
  }
  return (
    <AuthShell admin title="Ask for an admin account" intro="You don’t need a student ID. An administrator approves every new admin." headline={headline} card={card} switchTo={<><span className="max-sm:hidden">Already an admin? </span>{logIn}</>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        {accountSwitch}
        <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <TextField label="Position" placeholder="Student affairs volunteer" error={errors.position?.message} {...register('position')} />
        <TextAreaField label="Why do you need admin access?" rows={3} maxLength={500} error={errors.reason?.message} {...register('reason')} />
        <h2 className="border-t border-border pt-6 text-lg">Sign-in details</h2>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" hint="We’ll send the answer here." error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <PasswordStrength value={password} />
        <PasswordField label="Repeat password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <p className="flex gap-3 rounded-xl bg-surface-2 px-4 py-3.5 text-sm leading-relaxed"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-accent" />Admins see student ID photos and settle disputes. Everything they decide is written to a log.</p>
        <FormError error={ask.error} />
        <Button type="submit" size="lg" loading={ask.isPending} className="w-full">Ask for approval</Button>
        <p className="text-center text-sm text-muted">Already an admin? {logIn}</p>
      </form>
    </AuthShell>
  );
}
