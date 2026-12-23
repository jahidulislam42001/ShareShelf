import { MailCheck } from 'lucide-react';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { authApi } from '../api/authApi';

export function VerifyEmailBanner() {
  const resend = useApiMutation(() => authApi.resendVerification(), { success: 'Confirmation email sent' });
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-gold/30 bg-gold/10 px-5 py-3 text-sm">
      <MailCheck size={18} className="text-accent" />
      <span>Confirm your email to list items and send requests.</span>
      <button type="button" className="font-semibold text-accent underline underline-offset-4" disabled={resend.isPending} onClick={() => resend.mutate(undefined)}>Send the email again</button>
    </div>
  );
}
