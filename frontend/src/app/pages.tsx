import { useAuth } from '@/features/auth/hooks/useAuth';
import { homeFor } from '@/shared/lib/homeFor';
import { Compass, Lock } from 'lucide-react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Button, ButtonLink } from '@/shared/components/Button';
import { EmptyState } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return <EmptyState icon={<Compass />} title="This page isn’t on the shelf" action={<ButtonLink to="/browse">Browse items</ButtonLink>}>The address may be wrong, or the page has moved.</EmptyState>;
}
export function ForbiddenPage() {
  useDocumentTitle('No access');
  const { user } = useAuth();
  return <EmptyState icon={<Lock />} title="You don’t have access to this page" action={<ButtonLink to={user ? homeFor(user) : '/'}>Go to your dashboard</ButtonLink>}>It’s for moderators or administrators.</EmptyState>;
}
export function CrashPage() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="grid min-h-screen place-items-center px-5">
      {missing ? <NotFoundPage /> : <EmptyState title="This page stopped working" action={<Button onClick={() => window.location.reload()}>Reload the page</Button>}>Your data is safe. Reloading usually fixes it.</EmptyState>}
    </main>
  );
}
