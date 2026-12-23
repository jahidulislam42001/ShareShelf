import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/shared/components/Button';
import { TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { authApi } from '../api/authApi';
import { AuthShell } from '../components/AuthShell';
import { forgotSchema, type ForgotForm } from '../schemas';

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset your password');
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotForm>({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } });
  const send = useApiMutation(authApi.forgotPassword, { toastError: false });
  return (
    <AuthShell title="Reset your password" headline="Back to your shelf in a minute.">
      {send.isSuccess ? (
        <div className="text-center"><p className="text-[15px] text-muted">If that address has an account, a reset link is on its way.</p><ButtonLink to="/login" className="mt-7 w-full">Back to log in</ButtonLink></div>
      ) : (
        <form onSubmit={handleSubmit(({ email }) => send.mutate(email))} noValidate className="space-y-5">
          <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <FormError error={send.error} />
          <Button type="submit" loading={send.isPending} className="w-full">Send reset link</Button>
          <p className="text-center text-sm"><Link to="/login" className="font-medium text-accent hover:underline">Back to log in</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
