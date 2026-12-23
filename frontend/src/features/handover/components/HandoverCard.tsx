import { CalendarClock, Check, Circle, MapPin } from 'lucide-react';
import { Card, CardTitle } from '@/shared/components/Layout';
import { formatDateTime } from '@/shared/lib/dates';
import { placeTypeLabels } from '@/shared/lib/labels';
import type { BorrowingDetail } from '@/shared/types/domain';

export function HandoverCard({ borrowing }: { borrowing: BorrowingDetail }) {
  const plan = borrowing.handover;
  if (!plan) return null;
  const steps: [string, string | null][] = [['Plan accepted by both', plan.acceptedAt], [`${borrowing.owner.fullName} handed it over`, plan.ownerConfirmedAt], [`${borrowing.borrower.fullName} received it`, plan.borrowerConfirmedAt]];
  return (
    <Card>
      <CardTitle>Handover</CardTitle>
      <div className="space-y-3 text-[15px]">
        <p className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-accent" /><span>{plan.placeLabel}<span className="block text-sm text-muted">{placeTypeLabels[plan.placeType]}</span></span></p>
        <p className="flex gap-3"><CalendarClock size={18} className="mt-0.5 shrink-0 text-accent" />{formatDateTime(plan.scheduledAt)}</p>
        {plan.note && <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm">{plan.note}</p>}
      </div>
      <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">{steps.map(([label, at]) => <li key={label} className="flex items-center gap-2.5">{at ? <Check size={16} className="text-success" /> : <Circle size={16} className="text-muted" />}<span className={at ? '' : 'text-muted'}>{label}<span className="sr-only">{at ? ': done' : ': not yet'}</span></span></li>)}</ul>
    </Card>
  );
}
