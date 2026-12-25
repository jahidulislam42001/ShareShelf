import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { queryKeys } from '@/shared/api/queryKeys';
import { ButtonLink } from '@/shared/components/Button';
import { ErrorState, LoadingBlock } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { authApi } from '../api/authApi';
import { AuthShell } from '../components/AuthShell';
import { useAuth } from '../hooks/useAuth';

export default function VerifyEmailPage() {
  useDocumentTitle('Confirm your email');
  const { user } = useAuth();
  const client = useQueryClient();
  const token = useSearchParams()[0].get('token') ?? '';
  // A link works once, so the result is kept: re-rendering must not send the token twice.
  const verification = useQuery({ queryKey: ['verify-email', token], queryFn: () => authApi.verifyEmail(token), staleTime: Infinity, retry: false, refetchOnWindowFocus: false });
  useEffect(() => { if (verification.data) void client.invalidateQueries({ queryKey: queryKeys.me }); }, [verification.data, client]);
  const admin = verification.data?.admin;
  return (
    <AuthShell admin={admin} title="Confirm your email" headline={admin ? 'Keep every loan fair, and every student safe.' : 'One more step, and the shelf is yours.'}>
      {verification.isPending ? <LoadingBlock rows={1} /> : verification.error ? <ErrorState error={verification.error} /> : admin ? (
        <div>
          <p className="text-[15px] text-muted">Your email is confirmed. An administrator reads your request next, and we’ll email you the answer.</p>
          <ButtonLink to="/" variant="outline" className="mt-7 w-full">Back to the home page</ButtonLink>
        </div>
      ) : (
        <div>
          <p className="text-[15px] text-muted">Your email is confirmed. Add a photo of your student ID next, and you can start.</p>
          <ButtonLink to={user ? '/student-id' : '/login'} className="mt-7 w-full">{user ? 'Add your student ID' : 'Log in'}</ButtonLink>
        </div>
      )}
    </AuthShell>
  );
}
