import { Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Container } from '@/shared/components/Layout';
import { AppLayout } from './AppLayout';
import { PublicLayout } from './PublicLayout';

/** Browsing is open to everyone: members keep their sidebar, visitors get the public site around it. */
export function AdaptiveLayout() {
  const { user } = useAuth();
  if (user) return <AppLayout />;
  return <PublicLayout><Container className="py-12 sm:py-16"><Outlet /></Container></PublicLayout>;
}
