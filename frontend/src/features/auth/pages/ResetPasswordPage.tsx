import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/shared/components/Button';
import { PasswordField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { authApi } from '../api/authApi';
import { AuthShell } from '../components/AuthShell';
import { resetSchema, type ResetForm } from '../schemas';

export default function ResetPasswordPage() {
  useDocumentTitle('Choose a new password');
  const token = useSearchParams()[0].get('token') ?? '';
  const { register, handleSubmit, formState: { errors } } = useForm<ResetForm>({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirmPassword: '' } });
  const reset = useApiMutation(authApi.resetPassword, { toastError: false });
  return (
    <AuthShell title="Choose a new password" headline="Back to your shelf in a minute.">
      {reset.isSuccess ? (
        <div className="text-center"><p className="text-[15px] text-muted">Your password is changed. Log in with the new one.</p><ButtonLink to="/login" className="mt-7 w-full">Log in</ButtonLink></div>
      ) : (
        <form onSubmit={handleSubmit(({ password }) => reset.mutate({ token, password }))} noValidate className="space-y-5">
          <PasswordField label="New password" autoComplete="new-password" hint="At least 8 characters with a letter and a number." error={errors.password?.message} {...register('password')} />
          <PasswordField label="Repeat password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          <FormError error={reset.error} />
          <Button type="submit" loading={reset.isPending} className="w-full">Save password</Button>
          {reset.error && <p className="text-center text-sm"><Link to="/forgot-password" className="font-medium text-accent hover:underline">Request a new link</Link></p>}
        </form>
      )}
    </AuthShell>
  );
}
