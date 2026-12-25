import { zodResolver } from '@hookform/resolvers/zod';
import { IdCard } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useAreas } from '@/features/areas/hooks/useAreas';
import { Button, ButtonLink } from '@/shared/components/Button';
import { CheckboxField, PasswordField, SelectField, TextField } from '@/shared/components/Field';
import { FormError } from '@/shared/components/States';
import { academicYears, university } from '@/shared/config/university';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { applyFieldErrors } from '@/shared/lib/fieldErrors';
import { authApi } from '../api/authApi';
import { AccountSwitch, useAdminSide } from '../components/AccountSwitch';
import { AuthShell } from '../components/AuthShell';
import { PasswordStrength } from '../components/PasswordStrength';
import { registerSchema, type RegisterForm } from '../schemas';
import { AdminRequest } from './AdminRequest';

export default function RegisterPage() {
  const [admin, chooseSide] = useAdminSide();
  useDocumentTitle(admin ? 'Ask for an admin account' : 'Create your student account');
  const accountSwitch = <AccountSwitch label="Sign up as" admin={admin} onChange={chooseSide} />;
  return admin ? <AdminRequest accountSwitch={accountSwitch} /> : <StudentSignUp accountSwitch={accountSwitch} />;
}
function StudentSignUp({ accountSwitch }: { accountSwitch: ReactNode }) {
  const areas = useAreas();
  const departments = (areas.data ?? []).filter((a) => a.type === 'DEPARTMENT');
  const { register, handleSubmit, setError, watch, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema), defaultValues: { fullName: '', studentId: '', academicYear: '', departmentId: '', email: '', password: '', confirmPassword: '', studentConfirmed: false },
  });
  const signUp = useApiMutation(authApi.register, { toastError: false });
  const submit = handleSubmit(({ confirmPassword: _confirm, ...body }) => signUp.mutate(body, { onError: (e) => applyFieldErrors(e, setError, ['fullName', 'studentId', 'academicYear', 'departmentId', 'email', 'password', 'studentConfirmed']) }));
  const { fullName, studentId, academicYear, departmentId, password } = watch();
  const card = { fullName, studentId, academicYear, department: departments.find((d) => d.id === departmentId)?.name };
  const logIn = <Link to="/login" className="font-semibold text-accent hover:underline">Log in</Link>;

  if (signUp.data) {
    return (
      <AuthShell title="Check your email" headline="One more step, and the shelf is yours." card={card}>
        <p className="text-muted">We sent a link to <strong className="text-text">{signUp.data.email}</strong>. Open it to confirm your address, then log in and add a photo of your student ID.</p>
        <ButtonLink to="/login" size="lg" className="mt-7 w-full">Go to log in</ButtonLink>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Create your student account" intro={`For ${university.shortName} students. One account to lend and to borrow.`} headline="Lend what you own. Borrow what you’d rather not buy." card={card} switchTo={<><span className="max-sm:hidden">Already a member? </span>{logIn}</>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        {accountSwitch}
        <TextField label="Full name" autoComplete="name" placeholder="As on your student ID" error={errors.fullName?.message} {...register('fullName')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Student ID" inputMode="numeric" autoComplete="off" maxLength={10} placeholder="0112430000" hint={university.studentIdHint} error={errors.studentId?.message} {...register('studentId')} />
          <SelectField label="Academic year" placeholder="Choose your year" options={academicYears.map((y) => ({ value: y, label: y }))} error={errors.academicYear?.message} {...register('academicYear')} />
        </div>
        <SelectField key={areas.data ? 'ready' : 'loading'} label="Department" placeholder="Choose your department" options={departments.map((d) => ({ value: d.id, label: d.name }))} error={errors.departmentId?.message} {...register('departmentId')} />
        <h2 className="border-t border-border pt-6 text-lg">Sign-in details</h2>
        <TextField label="University email" type="email" autoComplete="email" placeholder={university.emailExample} hint={`Ends in ${university.emailDomain}. Other students never see it.`} error={errors.email?.message} {...register('email')} />
        <PasswordField label="Password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <PasswordStrength value={password} />
        <PasswordField label="Repeat password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <p className="flex gap-3 rounded-xl bg-surface-2 px-4 py-3.5 text-sm leading-relaxed"><IdCard size={19} className="mt-0.5 shrink-0 text-accent" />When an owner approves your request, they see your name, student ID, department and year until the loan ends. Nobody else does, apart from our administrators.</p>
        <CheckboxField label={`I’m a current ${university.shortName} student, at least 18 years old, and I agree to share these details with owners I borrow from.`} error={errors.studentConfirmed?.message} {...register('studentConfirmed')} />
        <FormError error={signUp.error} />
        <Button type="submit" size="lg" loading={signUp.isPending} className="w-full">Create account</Button>
        <p className="text-center text-sm text-muted">Already a member? {logIn}</p>
      </form>
    </AuthShell>
  );
}
