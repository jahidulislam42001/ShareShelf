import { IdCard, MailCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '@/features/auth/api/authApi';
import { Button, ButtonLink } from '@/shared/components/Button';
import { EmptyState } from '@/shared/components/States';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import type { CurrentUser } from '@/shared/types/domain';

/** The one thing a student still has to do before listing or borrowing, or null when nothing is left. */
export function verificationStep(user: CurrentUser): 'email' | 'id' | 'waiting' | 'admin' | null {
  if (!user.emailVerified) return 'email';
  if (!user.student) return 'admin';
  if (user.student.status === 'VERIFIED') return null;
  return user.student.status === 'PENDING' ? 'waiting' : 'id';
}
const useResend = () => useApiMutation(() => authApi.resendVerification(), { success: 'Confirmation email sent' });

export function VerificationBanner({ user }: { user: CurrentUser }) {
  const resend = useResend();
  const step = verificationStep(user);
  if (!step || step === 'admin') return null;
  const link = 'font-semibold text-accent underline underline-offset-4';
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-brand/30 bg-brand/10 px-5 py-3 text-center text-sm">
      {step === 'email' ? <MailCheck size={18} className="text-accent" /> : <IdCard size={18} className="text-accent" />}
      {step === 'email' && <><span>Confirm your university email to list items and send requests.</span><button type="button" className={link} disabled={resend.isPending} onClick={() => resend.mutate(undefined)}>Send the email again</button></>}
      {step === 'id' && <><span>{user.student?.status === 'REJECTED' ? 'Your student ID wasn’t accepted.' : 'Verify your student ID to list items and send requests.'}</span><Link to="/student-id" className={link}>{user.student?.status === 'REJECTED' ? 'See why and try again' : 'Add your student ID'}</Link></>}
      {step === 'waiting' && <span>We’re checking your student ID. You can look around in the meantime.</span>}
    </div>
  );
}

/** Shows its children to verified students, and the missing step to everyone else. */
export function VerifiedOnly({ user, action, children }: { user: CurrentUser; action: string; children: ReactNode }) {
  const resend = useResend();
  switch (verificationStep(user)) {
    case null: return children;
    case 'email': return <EmptyState icon={<MailCheck />} title="Confirm your email first" action={<Button loading={resend.isPending} onClick={() => resend.mutate(undefined)}>Send the email again</Button>}>Open the link we sent to {user.email}. After that you can {action}.</EmptyState>;
    case 'waiting': return <EmptyState icon={<IdCard />} title="Your student ID is being checked">You can {action} as soon as it’s verified. We’ll send you a notification.</EmptyState>;
    case 'admin': return <EmptyState icon={<IdCard />} title="For student accounts">Admin accounts can’t {action}.</EmptyState>;
    default: return <EmptyState icon={<IdCard />} title="Verify your student ID first" action={<ButtonLink to="/student-id">Add your student ID</ButtonLink>}>Everyone who lends or borrows here is a checked student. It takes one photo.</EmptyState>;
  }
}
