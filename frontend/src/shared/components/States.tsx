import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { toApiError } from '@/shared/api/apiClient';
import { cn } from '@/shared/utils/cn';
import { Button } from './Button';

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-2xl bg-surface-2', className)} />;

export function LoadingBlock({ rows = 3, className = 'h-24' }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3">
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className={className} />)}
    </div>
  );
}
export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-14 text-center">
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-xl bg-navy text-gold">{icon}</div>}
      <h2 className="text-2xl tracking-normal">{title}</h2>
      {children && <p className="mt-2 max-w-md text-[15px] text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const apiError = toApiError(error);
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl border border-danger/30 bg-danger/5 px-6 py-12 text-center">
      <CircleAlert className="mb-3 text-danger" />
      <p className="max-w-md text-[15px]">{apiError.message}</p>
      {onRetry && apiError.status !== 404 && apiError.status !== 403 && <Button variant="outline" className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
export function FormError({ error }: { error: unknown }) {
  if (!error) return null;
  return <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{toApiError(error).message}</p>;
}

interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isPending: boolean;
  refetch: () => unknown;
}
/** Renders the loading, error or loaded view of a query, so pages only describe the loaded one. */
export function QueryView<T>({ query, loading, children }: { query: QueryLike<T>; loading?: ReactNode; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isPending) return <>{loading ?? <LoadingBlock />}</>;
  return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
}
