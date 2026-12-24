import { Card, CardTitle } from '@/shared/components/Layout';
import { inclusiveDays } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingDetail } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';

/** Payment is settled between the two people. This card holds the full explanation; PricePanel, RequestForm and nextStep repeat it briefly. */
function paymentNote(b: BorrowingDetail, userId: string): string {
  const owner = b.owner.id === userId;
  if (b.status === 'REJECTED' || b.status === 'CANCELLED') return 'Nothing to pay, because this borrowing didn’t go ahead.';
  if (b.handover?.borrowerConfirmedAt) return owner ? `${b.borrower.fullName} pays you directly at the handover.` : `You pay ${b.owner.fullName} directly at the handover.`;
  if (userId !== b.borrower.id && !owner) return 'Paid directly to the owner at the handover.';
  return owner ? `${b.borrower.fullName} pays you directly when they collect the item.` : `Pay ${b.owner.fullName} directly when you collect the item. Don’t pay in advance.`;
}
export function PaymentCard({ borrowing: b, userId }: { borrowing: BorrowingDetail; userId: string }) {
  const off = b.status === 'REJECTED' || b.status === 'CANCELLED';
  return (
    <Card>
      <CardTitle>{b.owner.id === userId ? 'What you earn' : 'What it costs'}</CardTitle>
      <p className={`text-[34px] leading-none font-bold tracking-tight ${off ? 'text-muted line-through' : ''}`}>{formatMoney(b.totalPrice)}</p>
      <p className="mt-2.5 text-sm text-muted">{formatMoney(b.pricePerDay)} × {plural(inclusiveDays(b.startDate, b.returnDate), 'day')}</p>
      <p className="mt-4 border-t border-border pt-4 text-sm">{paymentNote(b, userId)}</p>
    </Card>
  );
}
