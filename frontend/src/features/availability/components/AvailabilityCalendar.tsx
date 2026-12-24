import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { addDays, parseLocalDate, rangesOverlap, today, toLocalDate } from '@/shared/lib/dates';
import type { LocalDate } from '@/shared/types/api';
import type { BlockedPeriod } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';

interface Props { periods: BlockedPeriod[]; start: LocalDate; end: LocalDate; /** Longest allowed stay. Leave it out when closing dates. */ maxDays?: number; onChange: (start: LocalDate, end: LocalDate) => void }
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** Picks a start and an end day. The first click starts a range and the second one ends it. */
export function AvailabilityCalendar({ periods, start, end, maxDays, onChange }: Props) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const now = today();
  const days = useMemo(() => {
    const offset = (month.getDay() + 6) % 7; // Weeks start on Monday.
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array<null>(offset).fill(null), ...Array.from({ length: count }, (_, i) => toLocalDate(new Date(month.getFullYear(), month.getMonth(), i + 1)))];
  }, [month]);
  const picking = !!start && !end;
  const blocked = (d: LocalDate) => periods.some((p) => d >= p.startDate && d <= p.endDate);
  const unreachable = (d: LocalDate) => picking && d > start && ((maxDays !== undefined && d > addDays(start, maxDays - 1)) || periods.some((p) => rangesOverlap(p.startDate, p.endDate, start, d)));
  const pick = (d: LocalDate) => (picking && d >= start ? onChange(start, d) : onChange(d, ''));
  const move = (by: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + by, 1));
  const arrow = 'grid size-9 place-items-center rounded-xl border border-border hover:border-brand disabled:opacity-30';
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" aria-label="Previous month" className={arrow} disabled={toLocalDate(month) <= now} onClick={() => move(-1)}><ChevronLeft size={16} /></button>
        <p className="font-semibold text-lg" aria-live="polite">{monthFormat.format(month)}</p>
        <button type="button" aria-label="Next month" className={arrow} onClick={() => move(1)}><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs text-muted" aria-hidden>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="py-1.5">{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((d, i) => {
          if (!d) return <span key={`gap-${i}`} />;
          const taken = blocked(d);
          const edge = d === start || d === end;
          const inside = !!start && !!end && d > start && d < end;
          return (
            <button key={d} type="button" disabled={d < now || taken || unreachable(d)} aria-pressed={edge || inside} onClick={() => pick(d)}
              aria-label={`${dayFormat.format(parseLocalDate(d))}${taken ? ', not available' : ''}`}
              className={cn('h-10 text-sm tabular-nums transition', edge ? 'rounded-lg bg-cta font-bold text-on-brand' : inside ? 'bg-brand/20' : 'rounded-lg hover:bg-surface-2', taken && 'text-muted/60 line-through', (d < now || unreachable(d)) && 'text-muted/50', d === now && !edge && 'ring-1 ring-border ring-inset')}>
              {parseLocalDate(d).getDate()}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[13px] text-muted">{picking ? 'Now choose the last day.' : 'Crossed-out days are taken.'}</p>
    </div>
  );
}
