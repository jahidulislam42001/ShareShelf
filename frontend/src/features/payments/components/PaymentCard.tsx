import { Badge } from '@/shared/components/Badge';
import { Card, CardTitle } from '@/shared/components/Layout';
import { inclusiveDays } from '@/shared/lib/dates';
import { paymentMethodLabels } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingDetail } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';

/** Where the money is, in words that fit the reader. */
function paymentNote(b: BorrowingDetail, userId: string): string {
  const isOwner = b.owner.id === userId;
  const isBorrower = b.borrower.id === userId;
  switch (b.payment?.status) {
    case 'HELD': return isOwner ? 'ShareShelf holds the money. It moves to your balance when you confirm the return.' : `ShareShelf holds the money until the item is back. Then ${b.owner.fullName} gets it.`;
    case 'RELEASED': return isOwner ? 'The money is in your balance.' : `The money went to ${b.owner.fullName} after the return.`;
    case 'REFUNDED': return isBorrower ? `The full amount went back to your ${paymentMethodLabels[b.payment.method]} account.` : `The full amount went back to ${b.borrower.fullName}.`;
  }
  if (b.status === 'REJECTED' || b.status === 'CANCELLED') return 'Nothing was paid.';
  if (b.status === 'PENDING') return isOwner ? `${b.borrower.fullName} pays on ShareShelf after you approve.` : 'You pay on ShareShelf after the owner approves.';
  return isBorrower ? 'Pay here to confirm your dates. Never pay an owner outside ShareShelf.' : `${b.borrower.fullName} hasn’t paid yet.`;
}
export function PaymentCard({ borrowing: b, userId }: { borrowing: BorrowingDetail; userId: string }) {
  const off = b.status === 'REJECTED' || b.status === 'CANCELLED';
  const status = b.payment?.status;
  return (
    <Card>
      <CardTitle action={status && <Badge tone={status === 'RELEASED' ? 'success' : status === 'HELD' ? 'info' : 'neutral'}>{{ HELD: 'Paid, on hold', RELEASED: 'Paid out', REFUNDED: 'Refunded' }[status]}</Badge>}>{b.owner.id === userId ? 'What you earn' : 'What it costs'}</CardTitle>
      <p className={`text-[34px] leading-none font-bold tracking-tight ${off ? 'text-muted line-through' : ''}`}>{formatMoney(b.totalPrice)}</p>
      <p className="mt-2.5 text-sm text-muted">{formatMoney(b.pricePerDay)} × {plural(inclusiveDays(b.startDate, b.returnDate), 'day')}{b.payment && b.borrower.id === userId && `, paid with ${paymentMethodLabels[b.payment.method]}`}</p>
      <p className="mt-4 border-t border-border pt-4 text-sm">{paymentNote(b, userId)}</p>
    </Card>
  );
}
