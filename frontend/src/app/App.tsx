import type { ReactNode } from 'react';
import { RouterProvider } from 'react-router-dom';
import { ToastProvider } from '@/shared/components/Toast';
import { AuthProvider } from './providers/AuthProvider';
import { QueryProvider } from './providers/QueryProvider';
import type { AppRouter } from './router';

export function App({ router, children }: { router: AppRouter; children?: ReactNode }) {
  return <QueryProvider><ToastProvider><AuthProvider><RouterProvider router={router} />{children}</AuthProvider></ToastProvider></QueryProvider>;
}
