import { ArrowDownLeft, ArrowUpRight, Hourglass, Undo2, Wallet } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatInstantDate } from '@/shared/lib/dates';
import { paymentMethodLabels } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import type { Transaction, TransactionKind } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { WithdrawDialog } from '../components/WithdrawDialog';
import { useMoneySummary, useTransactions } from '../hooks/usePayments';

const kinds: Record<TransactionKind, { label: string; icon: ReactNode; sign: string; tone: string }> = {
  PAYMENT: { label: 'Paid', icon: <ArrowUpRight size={18} />, sign: '−', tone: '' },
  REFUND: { label: 'Refunded', icon: <Undo2 size={18} />, sign: '+', tone: 'text-success' },
  DEPOSIT_RETURN: { label: 'Deposit returned', icon: <Undo2 size={18} />, sign: '+', tone: 'text-success' },
  COMPENSATION: { label: 'From the deposit, for damage', icon: <ArrowDownLeft size={18} />, sign: '+', tone: 'text-success' },
  HELD: { label: 'On hold until the return', icon: <Hourglass size={18} />, sign: '', tone: 'text-muted' },
  EARNING: { label: 'Earned', icon: <ArrowDownLeft size={18} />, sign: '+', tone: 'text-success' },
  WITHDRAWAL: { label: 'Withdrawn', icon: <ArrowUpRight size={18} />, sign: '−', tone: '' },
};
function Row({ transaction: t }: { transaction: Transaction }) {
  const kind = kinds[t.kind];
  return (
    <li className="flex items-center gap-4 px-5 py-4 sm:px-6">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-accent">{kind.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t.borrowing ? <Link to={`/borrowings/${t.borrowing.id}`} className="hover:text-accent">{t.borrowing.itemTitle}</Link> : 'Balance withdrawal'}</p>
        <p className="mt-0.5 text-sm text-muted">{kind.label}{t.method && `, ${paymentMethodLabels[t.method]}`}, {formatInstantDate(t.createdAt)}</p>
      </div>
      <p className={cn('shrink-0 font-bold tabular-nums', kind.tone)}>{kind.sign}{formatMoney(t.amount)}</p>
    </li>
  );
}
export default function PaymentsPage() {
  useDocumentTitle('Payments');
  const [page, setPage] = useState(0);
  const [withdrawing, setWithdrawing] = useState(false);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Payments" description="What you earn from lending, what you pay to borrow, and what is still on hold." />
      <QueryView query={useMoneySummary()} loading={<LoadingBlock rows={1} className="h-44" />}>{(m) => (
        <>
          <section className="grid gap-8 rounded-2xl bg-panel p-6 text-on-panel sm:grid-cols-[1.4fr_1fr] sm:p-8">
            <div>
              <h2 className="text-base font-medium tracking-normal text-on-panel/75">Your balance</h2>
              <p className="mt-2 text-5xl leading-none font-extrabold tracking-tight tabular-nums">{formatMoney(m.balance)}</p>
              <Button className="mt-6" disabled={m.balance === 0} onClick={() => setWithdrawing(true)}>Withdraw</Button>
            </div>
            <div className="border-on-panel/15 max-sm:border-t max-sm:pt-6 sm:border-l sm:pl-8">
              <p className="text-base font-medium text-on-panel/75">On hold for you</p>
              <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">{formatMoney(m.held)}</p>
              <p className="mt-3 text-sm leading-relaxed text-on-panel/70">Borrowers have paid this. It joins your balance when you confirm each return.</p>
              {m.deposits > 0 && <p className="mt-3 border-t border-on-panel/15 pt-3 text-sm"><strong className="font-semibold">{formatMoney(m.deposits)}</strong> of your own deposits is on hold too. It comes back after each return.</p>}
            </div>
          </section>
          {withdrawing && <WithdrawDialog amount={m.balance} onClose={() => setWithdrawing(false)} />}
        </>
      )}</QueryView>
      <h2 className="mt-10 mb-4 text-2xl">History</h2>
      <QueryView query={useTransactions(page)}>{(data) => data.content.length
        ? <><ul className="divide-y divide-border rounded-2xl border border-border bg-surface">{data.content.map((t) => <Row key={t.id} transaction={t} />)}</ul><Pagination page={data} onChange={setPage} /></>
        : <EmptyState icon={<Wallet />} title="No payments yet">Payments appear here once you lend or borrow something.</EmptyState>}</QueryView>
    </div>
  );
}
