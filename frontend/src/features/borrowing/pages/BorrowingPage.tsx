import { Flag } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { HandoverCard } from '@/features/handover/components/HandoverCard';
import { HandoverDialog } from '@/features/handover/components/HandoverDialog';
import { CheckoutDialog } from '@/features/payments/components/CheckoutDialog';
import { PaymentCard } from '@/features/payments/components/PaymentCard';
import { ReportDialog } from '@/features/reports/components/ReportDialog';
import { ReviewDialog } from '@/features/reviews/components/ReviewDialog';
import { StudentIdCard } from '@/features/student/components/StudentIdCard';
import { Avatar } from '@/shared/components/Avatar';
import { BorrowingBadge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { ItemPicture } from '@/shared/components/ItemArt';
import { Card, CardTitle } from '@/shared/components/Layout';
import { ConfirmDialog } from '@/shared/components/Modal';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime, formatRange, inclusiveDays } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingDetail, BorrowingStatus } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import type { SimpleAction } from '../api/borrowingApi';
import { ConditionReportDialog, ConditionReports } from '../components/ConditionReports';
import { Conversation } from '../components/Conversation';
import { ReasonDialog } from '../components/ReasonDialog';
import { useBorrowing, useBorrowingAction, useDispute, useRejectRequest } from '../hooks/useBorrowing';
import { nextStep, type Step } from '../lib/nextStep';

const labels: Record<Step, string> = {
  approve: 'Approve request', reject: 'Decline', pay: 'Pay now', cancel: 'Cancel borrowing', 'plan-handover': 'Plan handover', 'replan-handover': 'Suggest another plan', 'accept-handover': 'Accept plan',
  'confirm-handover': 'I handed it over', 'confirm-receipt': 'I have the item', 'condition-handover': 'Record condition', 'condition-return': 'Record condition', 'request-return': 'Return the item',
  'confirm-return': 'It’s back with me', dispute: 'Raise a concern', review: 'Write a review',
};
const CLOSED: BorrowingStatus[] = ['RETURNED', 'REJECTED', 'CANCELLED'];
const IMMEDIATE: Step[] = ['approve', 'accept-handover', 'confirm-handover', 'confirm-receipt', 'request-return', 'confirm-return'];

export default function BorrowingPage() {
  const { id = '' } = useParams();
  return <QueryView query={useBorrowing(id)} loading={<LoadingBlock className="h-40" />}>{(b) => <BorrowingView borrowing={b} />}</QueryView>;
}
function BorrowingView({ borrowing: b }: { borrowing: BorrowingDetail }) {
  useDocumentTitle(b.item.title);
  const user = useCurrentUser();
  const [dialog, setDialog] = useState<Step | 'report'>();
  const close = () => setDialog(undefined);
  const act = useBorrowingAction(b.id, close);
  const reject = useRejectRequest(b.id, close);
  const dispute = useDispute(b.id, close);
  const participant = b.owner.id === user.id || b.borrower.id === user.id;
  const other = b.owner.id === user.id ? b.borrower : b.owner;
  const step = nextStep(b, user.id);
  const run = (s: Step) => (IMMEDIATE.includes(s) ? act.mutate(s as SimpleAction) : setDialog(s));
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-5">
        <ItemPicture url={b.item.coverImageUrl} slug={b.item.category.slug} alt={b.item.title} className="size-24 shrink-0 rounded-2xl" />
        <div className="min-w-60 flex-1">
          <h1 className="text-[clamp(1.8rem,3.4vw,2.5rem)]"><Link to={`/items/${b.item.id}`} className="hover:text-accent">{b.item.title}</Link></h1>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-[15px] text-muted">{formatRange(b.startDate, b.returnDate)}, {plural(inclusiveDays(b.startDate, b.returnDate), 'day')}<BorrowingBadge borrowing={b} /></p>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {participant && (
            <section className="rounded-2xl bg-panel p-6 text-on-panel sm:p-8">
              <h2 className="text-[26px]">{step.title}</h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-on-panel/75">{step.text}</p>
              {(step.primary || step.others.length > 0) && <div className="mt-6 flex flex-wrap gap-2.5">
                {step.primary && <Button loading={act.isPending && act.variables === step.primary} disabled={act.isPending} onClick={() => step.primary && run(step.primary)}>{labels[step.primary]}</Button>}
                {step.others.map((s) => <Button key={s} variant="glass" disabled={act.isPending} onClick={() => run(s)}>{labels[s]}</Button>)}
              </div>}
            </section>
          )}
          <Conversation borrowing={b} userId={user.id} canWrite={participant && !CLOSED.includes(b.status)} />
          <HandoverCard borrowing={b} />
          <ConditionReports borrowingId={b.id} />
        </div>
        <div className="space-y-6">
          <PaymentCard borrowing={b} userId={user.id} />
          {(participant ? [other] : [b.owner, b.borrower]).map((person) => (
            <Card key={person.id}>
              <Link to={`/users/${person.id}`} className="flex items-center gap-4 hover:text-accent"><Avatar name={person.fullName} url={person.avatarUrl} /><span><span className="block font-medium">{person.fullName}</span><span className="block text-sm text-muted">{person.id === b.owner.id ? 'Owner' : 'Borrower'}</span></span></Link>
              {person.id === b.borrower.id && b.borrowerIdentity && (
                <div className="mt-5"><StudentIdCard identity={b.borrowerIdentity} photoUrl={b.borrower.avatarUrl} status="VERIFIED" /><p className="mt-3 text-[13px] text-muted">Checked against their student ID. Use it only for this loan. It’s hidden again when the loan ends.</p></div>
              )}
              {participant && <Button variant="ghost" size="sm" className="mt-3 -ml-2" icon={<Flag size={14} />} onClick={() => setDialog('report')}>Report a problem</Button>}
            </Card>
          ))}
          <Card>
            <CardTitle>Activity</CardTitle>
            <ol className="space-y-4 border-l border-border pl-5 text-sm">{b.events.toReversed().map((e) => (
              <li key={e.id} className="relative"><span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full bg-brand ring-4 ring-surface" /><p><span className="font-medium">{e.actor.id === user.id ? 'You' : e.actor.fullName}</span>: {e.message}</p><p className="mt-0.5 text-[13px] text-muted">{formatDateTime(e.createdAt)}</p></li>
            ))}</ol>
          </Card>
        </div>
      </div>
      {dialog === 'cancel' && <ConfirmDialog title="Cancel this borrowing?" confirmLabel="Cancel borrowing" danger loading={act.isPending} onClose={close} onConfirm={() => act.mutate('cancel')}><p>{other.fullName} will be told, and the dates open up for others.{b.payment && ` The full ${formatMoney(b.payment.amount + b.payment.deposit)} goes back to ${b.borrower.id === user.id ? 'you' : b.borrower.fullName}.`} This can’t be undone.</p></ConfirmDialog>}
      {dialog === 'reject' && <ReasonDialog title="Decline this request?" intro={`${other.fullName} will see your reason.`} label="Reason" optional submitLabel="Decline request" loading={reject.isPending} error={reject.error} onSubmit={(r) => reject.mutate(r)} onClose={close} />}
      {dialog === 'dispute' && <ReasonDialog title="Raise a concern" intro="This pauses the borrowing and asks a moderator to help. They’ll see the dates, your messages, the condition reports and what you write here." label="What is wrong?" minLength={10} submitLabel="Ask a moderator" loading={dispute.isPending} error={dispute.error} onSubmit={(r) => dispute.mutate(r)} onClose={close} />}
      {dialog === 'pay' && <CheckoutDialog borrowing={b} onClose={close} />}
      {(dialog === 'plan-handover' || dialog === 'replan-handover') && <HandoverDialog borrowing={b} onClose={close} />}
      {(dialog === 'condition-handover' || dialog === 'condition-return') && <ConditionReportDialog borrowingId={b.id} stage={dialog === 'condition-handover' ? 'HANDOVER' : 'RETURN'} onClose={close} />}
      {dialog === 'review' && <ReviewDialog borrowingId={b.id} name={other.fullName} onClose={close} />}
      {dialog === 'report' && <ReportDialog targetType="BORROWING" targetId={b.id} label="this borrowing" onClose={close} />}
    </>
  );
}
