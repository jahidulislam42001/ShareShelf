import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { ReasonDialog } from '@/features/borrowing/components/ReasonDialog';
import { Avatar } from '@/shared/components/Avatar';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { Card, PageHeader } from '@/shared/components/Layout';
import { ConfirmDialog } from '@/shared/components/Modal';
import { EmptyState, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatInstantDate } from '@/shared/lib/dates';
import type { AdminRequest } from '@/shared/types/domain';
import { useAdminRequests, useAdminUsers, useDecideAdminRequest } from '../hooks/useAdmin';

export default function AdminsPage() {
  useDocumentTitle('Admin accounts');
  const admins = useAdminUsers({ role: 'ADMIN', page: 0 });
  return (
    <>
      <PageHeader title="Admin accounts" description="Anyone can ask for an admin account on the sign up page. Nobody gets in until you approve them here." />
      <h2 className="mb-4 text-2xl">Requests</h2>
      <QueryView query={useAdminRequests()}>{(rows) => rows.length ? <ul className="space-y-4">{rows.map((r) => <li key={r.id}><Request request={r} /></li>)}</ul>
        : <EmptyState icon={<ShieldCheck />} title="No requests waiting">New requests appear here.</EmptyState>}</QueryView>
      <h2 className="mt-12 mb-4 text-2xl">Current admins</h2>
      <QueryView query={admins}>{(data) => (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">{data.content.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-6"><Avatar name={u.fullName} url={u.avatarUrl} /><div className="min-w-0 flex-1"><p className="font-medium">{u.fullName}</p><p className="truncate text-sm text-muted">{u.email}</p></div>{u.status !== 'ACTIVE' && <Badge tone="danger">Suspended</Badge>}<p className="text-sm text-muted">Since {formatInstantDate(u.createdAt)}</p></li>
        ))}</ul>
      )}</QueryView>
      <p className="mt-4 text-sm text-muted">To take someone’s access away, suspend the account under Users.</p>
    </>
  );
}
function Request({ request: r }: { request: AdminRequest }) {
  const [dialog, setDialog] = useState<'approve' | 'decline'>();
  const close = () => setDialog(undefined);
  const decide = useDecideAdminRequest(close);
  const open = (next: 'approve' | 'decline') => { decide.reset(); setDialog(next); };
  return (
    <Card>
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={r.fullName} url={null} />
        <div className="min-w-52 flex-1"><h3 className="text-xl">{r.fullName}</h3><p className="mt-1 text-sm text-muted">{r.position}, asked on {formatInstantDate(r.createdAt)}</p><p className="mt-1 flex flex-wrap items-center gap-2 text-sm wrap-anywhere">{r.email}<Badge tone={r.emailVerified ? 'success' : 'neutral'}>{r.emailVerified ? 'Email confirmed' : 'Email not confirmed'}</Badge></p></div>
        <div className="flex gap-2"><Button size="sm" disabled={!r.emailVerified} onClick={() => open('approve')}>Approve</Button><Button size="sm" variant="ghost" onClick={() => open('decline')}>Decline</Button></div>
      </div>
      <p className="mt-4 rounded-2xl rounded-tl-sm bg-surface-2 px-4 py-3 text-[15px]">{r.reason}</p>
      {dialog === 'approve' && <ConfirmDialog title={`Make ${r.fullName} an admin?`} confirmLabel="Approve admin" loading={decide.isPending} error={decide.error} onClose={close} onConfirm={() => decide.mutate({ id: r.id, status: 'APPROVED' })}><p>They can see student ID photos, settle disputes, suspend accounts and approve other admins. Approve only someone you know.</p></ConfirmDialog>}
      {dialog === 'decline' && <ReasonDialog title="Decline this request?" intro={`We email your reason to ${r.fullName}.`} label="Reason" minLength={5} submitLabel="Decline request" loading={decide.isPending} error={decide.error} onSubmit={(reason) => decide.mutate({ id: r.id, status: 'REJECTED', reason })} onClose={close} />}
    </Card>
  );
}
