import { LoadingBlock, QueryView } from '@/shared/components/States';
import { formatMoney } from '@/shared/lib/money';
import { useMoneySummary } from '../hooks/usePayments';

/** What lending brought in and what borrowing saved. */
export function MoneyTiles() {
  return (
    <QueryView query={useMoneySummary()} loading={<LoadingBlock rows={1} className="h-28" />}>{(m) => (
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {([['Earned from lending', m.earned, 'text-success'], ['On hold until returned', m.held, ''], ['Spent on borrowing', m.spent, ''], ['Saved by not buying', m.saved, 'text-accent']] as const).map(([label, value, tone]) => (
          <div key={label} className="flex flex-col-reverse justify-end rounded-2xl border border-border bg-surface p-5 sm:p-6"><dt className="mt-1.5 text-[13px] text-muted sm:text-sm">{label}</dt><dd className={`text-2xl font-bold tracking-tight tabular-nums sm:text-[30px] ${tone}`}>{formatMoney(value)}</dd></div>
        ))}
      </dl>
    )}</QueryView>
  );
}
