import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';
import { formatRange, inclusiveDays } from '@/shared/lib/dates';
import { env } from '@/shared/lib/env';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingDetail, PaymentMethod } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import { usePay } from '../hooks/usePayments';
import { DemoNotice, MethodPicker } from './MethodPicker';

const methods: PaymentMethod[] = ['BKASH', 'NAGAD', 'CARD'];

export function CheckoutDialog({ borrowing: b, onClose }: { borrowing: BorrowingDetail; onClose: () => void }) {
  const [method, setMethod] = useState<PaymentMethod>('BKASH');
  const total = b.totalPrice + b.deposit;
  const pay = usePay(b.id, onClose);
  return (
    <Modal title="Pay for this loan" onClose={onClose}>
      <form className="space-y-4.5" onSubmit={(e) => { e.preventDefault(); pay.mutate(method); }}>
        <div className="rounded-2xl bg-surface-2 px-5 py-4">
          <p className="font-semibold">{b.item.title}</p>
          <p className="mt-1 text-sm text-muted">{formatRange(b.startDate, b.returnDate)}</p>
          <p className="mt-3 flex items-baseline justify-between gap-3 border-t border-border pt-3 text-sm text-muted">{formatMoney(b.pricePerDay)} × {plural(inclusiveDays(b.startDate, b.returnDate), 'day')}<span className={b.deposit ? 'font-semibold text-text' : 'text-2xl font-bold text-text'}>{formatMoney(b.totalPrice)}</span></p>
          {b.deposit > 0 && <>
            <p className="mt-1.5 flex items-baseline justify-between gap-3 text-sm text-muted">Refundable deposit<span className="font-semibold text-text">{formatMoney(b.deposit)}</span></p>
            <p className="mt-3 flex items-baseline justify-between gap-3 border-t border-border pt-3 text-sm font-medium">You pay now<span className="text-2xl font-bold">{formatMoney(total)}</span></p>
          </>}
        </div>
        <MethodPicker legend="Pay with" methods={methods} value={method} onChange={setMethod} />
        <p className="flex gap-3 text-sm text-muted"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" />ShareShelf holds your money until the item is back.{b.deposit > 0 && ' Then you get the deposit back.'} If the loan is cancelled, you get a full refund.</p>
        {env.useMocks && <DemoNotice>No real money moves.</DemoNotice>}
        <FormError error={pay.error} />
        <Button type="submit" className="w-full" loading={pay.isPending}>Pay {formatMoney(total)}</Button>
      </form>
    </Modal>
  );
}
