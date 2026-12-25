import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, useCurrentUser } from '@/features/auth/hooks/useAuth';
import { LogoMark } from '@/shared/components/Brand';
import { homeFor } from '@/shared/lib/homeFor';
import type { Role } from '@/shared/types/domain';
import { ForbiddenPage } from './pages';

export const FullPageLoader = () => <div role="status" aria-label="Loading" className="grid min-h-screen place-items-center"><LogoMark className="size-14 animate-pulse" /></div>;

/** Waits until a stored session is checked, so a refresh never flashes the login page. */
export function SessionGate() {
  return useAuth().loading ? <FullPageLoader /> : <Outlet />;
}
export function RequireAuth() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  return <Outlet />;
}
export function GuestOnly() {
  const { user } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  return user ? <Navigate to={from ?? homeFor(user)} replace /> : <Outlet />;
}
/** Admins who are not students have no shelf, so student pages send them to the admin dashboard. */
export function StudentsOnly() {
  return useCurrentUser().student ? <Outlet /> : <Navigate to="/admin" replace />;
}
/** Hides staff pages from everyone else. The server still checks the role on every call. */
export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? <Outlet /> : <ForbiddenPage />;
}
