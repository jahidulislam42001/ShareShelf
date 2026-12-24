import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BorrowingBadge } from '@/shared/components/Badge';
import { ItemPicture } from '@/shared/components/ItemArt';
import { formatRange } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingSummary } from '@/shared/types/domain';

export function BorrowingRow({ borrowing: b, side }: { borrowing: BorrowingSummary; side: 'incoming' | 'outgoing' }) {
  return (
    <li>
      <Link to={`/borrowings/${b.id}`} className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition hover:border-gold/60">
        <ItemPicture url={b.item.coverImageUrl} slug={b.item.category.slug} alt={b.item.title} className="size-18 shrink-0 rounded-xl" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-lg leading-snug">{b.item.title}</span>
          <span className="mt-1 block text-sm text-muted">{side === 'incoming' ? `Borrower: ${b.borrower.fullName}` : `Owner: ${b.owner.fullName}`}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">{formatRange(b.startDate, b.returnDate)}<BorrowingBadge status={b.status} overdue={b.overdue} /></span>
          <span className="mt-2 block font-bold sm:hidden">{formatMoney(b.totalPrice)}</span>
        </span>
        <span className="shrink-0 font-bold max-sm:hidden">{formatMoney(b.totalPrice)}</span>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </Link>
    </li>
  );
}
