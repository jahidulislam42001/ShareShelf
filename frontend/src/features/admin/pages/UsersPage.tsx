import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { AreaChecklist } from '@/features/items/components/AreaChecklist';
import { Avatar } from '@/shared/components/Avatar';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { SelectField, TextField } from '@/shared/components/Field';
import { PageHeader } from '@/shared/components/Layout';
import { ConfirmDialog, Modal } from '@/shared/components/Modal';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, FormError, QueryView } from '@/shared/components/States';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { accountStatusLabels, optionsOf, roleLabels, studentIdStatusLabels } from '@/shared/lib/labels';
import type { AdminUser, Role } from '@/shared/types/domain';
import { useAdminAreas, useAdminUsers, useSetUserRole, useSetUserStatus } from '../hooks/useAdmin';

export default function UsersPage() {
  useDocumentTitle('Users');
  const me = useCurrentUser();
  const [text, setText] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [dialog, setDialog] = useState<{ kind: 'role' | 'status'; user: AdminUser }>();
  const users = useAdminUsers({ q: useDebounced(text.trim()), role, status, page });
  const close = () => setDialog(undefined);
  const setUserStatus = useSetUserStatus(close);
  const suspending = dialog?.user.status === 'ACTIVE';
  return (
    <>
      <PageHeader title="Users" description="Suspend an account that breaks the rules. Its listings leave the shelf until you reactivate it." />
      <div className="mb-6 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
        <TextField label="Search" type="search" placeholder="Name or email" value={text} onChange={(e) => { setText(e.target.value); setPage(0); }} />
        <SelectField label="Role" placeholder="All" options={optionsOf(roleLabels)} value={role} onChange={(e) => { setRole(e.target.value); setPage(0); }} />
        <SelectField label="Status" placeholder="All" options={optionsOf(accountStatusLabels)} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} />
      </div>
      <QueryView query={users}>{(data) => data.content.length ? <><ul className="divide-y divide-border rounded-2xl border border-border bg-surface">{data.content.map((u) => (
        <li key={u.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-6"><Avatar name={u.fullName} url={u.avatarUrl} />
          <div className="min-w-52 flex-1"><Link to={`/users/${u.id}`} className="font-medium hover:text-accent">{u.fullName}</Link><p className="text-sm text-muted">{u.email}{u.primaryArea && `, ${u.primaryArea.name}`}</p></div>
          {u.studentIdStatus && u.studentIdStatus !== 'VERIFIED' && <Badge>{studentIdStatusLabels[u.studentIdStatus]}</Badge>}<Badge tone={u.role === 'MEMBER' ? 'neutral' : 'brand'}>{roleLabels[u.role]}</Badge>{u.status !== 'ACTIVE' && <Badge tone="danger">{accountStatusLabels[u.status]}</Badge>}
          {u.id !== me.id && <div className="flex gap-2">{u.studentIdStatus && <Button size="sm" variant="outline" onClick={() => setDialog({ kind: 'role', user: u })}>Change role</Button>}<Button size="sm" variant={u.status === 'ACTIVE' ? 'danger' : 'primary'} onClick={() => { setUserStatus.reset(); setDialog({ kind: 'status', user: u }); }}>{u.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}</Button></div>}
        </li>
      ))}</ul><Pagination page={data} onChange={setPage} /></> : <EmptyState title="No users match">Try another name or fewer filters.</EmptyState>}</QueryView>
      {dialog?.kind === 'role' && <RoleDialog user={dialog.user} onClose={close} />}
      {dialog?.kind === 'status' && <ConfirmDialog title={`${suspending ? 'Suspend' : 'Reactivate'} ${dialog.user.fullName}?`} confirmLabel={suspending ? 'Suspend account' : 'Reactivate account'} danger={suspending} loading={setUserStatus.isPending} error={setUserStatus.error} onClose={close} onConfirm={() => setUserStatus.mutate({ id: dialog.user.id, status: suspending ? 'SUSPENDED' : 'ACTIVE' })}><p>{suspending ? 'They are logged out at once, their listings are hidden, and they can’t log in until you reactivate the account.' : 'They can log in again.'}</p></ConfirmDialog>}
    </>
  );
}
function RoleDialog({ user, onClose }: { user: AdminUser; onClose: () => void }) {
  const [role, setRole] = useState<Role>(user.role);
  const [areaIds, setAreaIds] = useState(user.moderatedAreas.map((a) => a.id));
  const areas = useAdminAreas();
  const save = useSetUserRole(onClose);
  return (
    <Modal title={`Role of ${user.fullName}`} onClose={onClose}><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); save.mutate({ id: user.id, role, areaIds }); }}>
      <SelectField label="Role" options={optionsOf(roleLabels)} value={role} onChange={(e) => setRole(e.target.value as Role)} />
      {role === 'MODERATOR' && <AreaChecklist label="Departments and clubs to moderate" options={(areas.data ?? []).filter((a) => a.active && a.type !== 'UNIVERSITY')} value={areaIds} onChange={setAreaIds} />}
      {role === 'ADMIN' && <p className="rounded-xl bg-brand/10 px-4 py-3 text-sm">Administrators can manage every group, account and setting.</p>}
      <FormError error={save.error} /><Button type="submit" className="w-full" loading={save.isPending}>Save role</Button>
    </form></Modal>
  );
}
