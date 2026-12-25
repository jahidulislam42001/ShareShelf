import { formatMoney } from '@/shared/lib/money';
import type { ItemDetail } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';

/** The daily price, what common loan lengths come to, and the price of buying instead. */
export function PricePanel({ item }: { item: ItemDetail }) {
  const lengths = [1, 3, 7, 14, 30].filter((d) => d < item.maxBorrowDays).concat(item.maxBorrowDays).slice(0, 3);
  return (
    <div className="mb-6">
      <h2 className="text-[34px] leading-none">{formatMoney(item.pricePerDay)}<span className="text-base font-normal tracking-normal text-muted"> a day</span></h2>
      <p className="mt-2.5 text-sm text-muted">Paid safely on ShareShelf after the owner approves.</p>
      <dl className="mt-5 grid auto-cols-fr grid-flow-col gap-2.5 text-center">{lengths.map((d) => (
        <div key={d} className="flex flex-col-reverse rounded-xl bg-surface-2 px-2 py-3"><dt className="mt-0.5 text-xs text-muted">{plural(d, 'day')}</dt><dd className="text-lg font-bold">{formatMoney(d * item.pricePerDay)}</dd></div>
      ))}</dl>
      {item.deposit > 0 && <p className="mt-3 rounded-xl border border-border px-4 py-3 text-sm"><strong className="font-semibold">{formatMoney(item.deposit)} deposit.</strong> The borrower gets it back when the item returns undamaged.</p>}
      {item.purchasePrice !== null && <p className="mt-3 rounded-xl bg-brand/10 px-4 py-3 text-sm">Buying one new costs about <strong className="font-semibold">{formatMoney(item.purchasePrice)}</strong>.</p>}
    </div>
  );
}
