import { ArrowRight, Flag, Gavel, IdCard, ShieldCheck, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { StaffQueue } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';

const rows: { key: keyof StaffQueue; label: string; to: string; Icon: typeof Flag }[] = [
  { key: 'studentIds', label: 'Student IDs to check', to: '/admin/student-ids', Icon: IdCard },
  { key: 'adminRequests', label: 'Requests for an admin account', to: '/admin/admins', Icon: ShieldCheck },
  { key: 'disputes', label: 'Open disputes', to: '/moderation/disputes', Icon: Gavel },
  { key: 'reports', label: 'Reports to review', to: '/moderation', Icon: Flag },
  { key: 'memberships', label: 'Club requests', to: '/moderation/memberships', Icon: UserPlus },
];
export const queueTotal = (queue: StaffQueue) => rows.reduce((sum, r) => sum + queue[r.key], 0);

export function NeedsAttention({ queue }: { queue: StaffQueue }) {
  return (
    <ul className="divide-y divide-border">{rows.map(({ key, label, to, Icon }) => (
      <li key={key}>
        <Link to={to} className="group flex items-center gap-4 py-3.5 hover:text-accent">
          <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', queue[key] ? 'bg-brand/12 text-accent' : 'bg-surface-2 text-muted')}><Icon size={18} /></span>
          <span className="flex-1 font-medium">{label}</span>
          <span className={cn('text-xl font-bold tabular-nums', !queue[key] && 'text-muted')}>{queue[key]}</span>
          <ArrowRight size={16} className="text-muted transition group-hover:translate-x-0.5" />
        </Link>
      </li>
    ))}</ul>
  );
}
