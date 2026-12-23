import { useState } from 'react';
import { Button } from '@/shared/components/Button';
import { Card, CardTitle } from '@/shared/components/Layout';
import { FormError, QueryView } from '@/shared/components/States';
import { formatRange } from '@/shared/lib/dates';
import { useAvailability, useCloseDates, useReopenDates } from '../hooks/useAvailability';
import { AvailabilityCalendar } from './AvailabilityCalendar';

const kinds = { RESERVED: 'Reserved', BORROWED: 'Borrowed', UNAVAILABLE: 'Closed by you' };
/** The owner's view of the calendar: what is booked, and which days they keep for themselves. */
export function ClosedDates({ itemId }: { itemId: string }) {
  const availability = useAvailability(itemId);
  const [range, setRange] = useState({ start: '', end: '' });
  const close = useCloseDates(itemId, () => setRange({ start: '', end: '' }));
  const reopen = useReopenDates(itemId);
  return (
    <Card>
      <CardTitle>Calendar</CardTitle>
      <p className="mb-5 text-sm text-muted">Choose days when you need the item yourself. Nobody can request them.</p>
      <QueryView query={availability}>
        {({ periods }) => (
          <div className="space-y-5">
            <AvailabilityCalendar periods={periods} start={range.start} end={range.end} onChange={(start, end) => setRange({ start, end })} />
            <FormError error={close.error} />
            <Button variant="navy" className="w-full" disabled={!range.end} loading={close.isPending} onClick={() => close.mutate({ startDate: range.start, endDate: range.end })}>Close these days</Button>
            {periods.length > 0 && <ul className="divide-y divide-border border-t border-border text-sm">{periods.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3"><span>{formatRange(p.startDate, p.endDate)}<span className="block text-muted">{kinds[p.kind]}</span></span>
                {p.kind === 'UNAVAILABLE' && <Button variant="ghost" size="sm" disabled={reopen.isPending} onClick={() => reopen.mutate(p.id)}>Reopen</Button>}</li>
            ))}</ul>}
          </div>
        )}
      </QueryView>
    </Card>
  );
}
