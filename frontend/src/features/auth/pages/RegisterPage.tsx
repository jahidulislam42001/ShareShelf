import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { AreaCascade } from '@/features/areas/components/AreaCascade';
import { Button, ButtonLink } from '@/shared/components/Button';
import { CheckboxField, PasswordField, TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { applyFieldErrors } from '@/shared/lib/fieldErrors';
import { authApi } from '../api/authApi';
import { AuthShell } from '../components/AuthShell';
import { registerSchema, type RegisterForm } from '../schemas';

export default function RegisterPage() {
  useDocumentTitle('Create an account');
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema), defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', primaryAreaId: '', adultConfirmed: false },
  });
  const signUp = useApiMutation(authApi.register, { toastError: false });
  const submit = handleSubmit(({ confirmPassword: _confirm, ...body }) => signUp.mutate(body, { onError: (e) => applyFieldErrors(e, setError, ['fullName', 'email', 'password', 'primaryAreaId', 'adultConfirmed']) }));

  if (signUp.data) {
    return (
      <AuthShell title="Check your email" headline="Good things are a few doors away.">
        <p className="text-[15px] text-muted">We sent a link to <strong className="text-text">{signUp.data.email}</strong>. Open it to confirm your address, then log in.</p>
        <ButtonLink to="/login" className="mt-7 w-full">Go to log in</ButtonLink>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Create an account" intro="One account to lend and to borrow." headline="Lend what you own. Borrow what you’d rather not buy.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <TextField label="Email" type="email" autoComplete="email" hint="Other members never see it." error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="new-password" hint="At least 8 characters with a letter and a number." error={errors.password?.message} {...register('password')} />
        <PasswordField label="Repeat password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <fieldset>
          <legend className="mb-1 font-semibold text-xl">Where do you live?</legend>
          <p className="mb-3 text-[13px] text-muted">Only the area. Never share your home address on ShareShelf.</p>
          <Controller control={control} name="primaryAreaId" render={({ field }) => <AreaCascade value={field.value} onChange={field.onChange} selectable={['RESIDENTIAL_AREA', 'NEIGHBORHOOD']} error={errors.primaryAreaId?.message} />} />
        </fieldset>
        <CheckboxField label="I am at least 18 years old." error={errors.adultConfirmed?.message} {...register('adultConfirmed')} />
        <FormError error={signUp.error} />
        <Button type="submit" loading={signUp.isPending} className="w-full">Create account</Button>
        <p className="text-center text-sm text-muted">Already a member? <Link to="/login" className="font-semibold text-accent hover:underline">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
