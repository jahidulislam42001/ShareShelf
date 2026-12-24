import { useState } from 'react';
import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';
import { env } from '@/shared/lib/env';
import { formatMoney } from '@/shared/lib/money';
import type { PayoutMethod } from '@/shared/types/domain';
import { useWithdraw } from '../hooks/usePayments';
import { DemoNotice, MethodPicker } from './MethodPicker';

const methods: PayoutMethod[] = ['BKASH', 'NAGAD', 'BANK'];

export function WithdrawDialog({ amount, onClose }: { amount: number; onClose: () => void }) {
  const [method, setMethod] = useState<PayoutMethod>('BKASH');
  const withdraw = useWithdraw(onClose);
  return (
    <Modal title="Withdraw your balance" onClose={onClose}>
      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); withdraw.mutate(method); }}>
        <MethodPicker legend="Send it to" methods={methods} value={method} onChange={setMethod} />
        {env.useMocks && <DemoNotice>No real money moves.</DemoNotice>}
        <FormError error={withdraw.error} />
        <Button type="submit" className="w-full" loading={withdraw.isPending}>Withdraw {formatMoney(amount)}</Button>
      </form>
    </Modal>
  );
}
