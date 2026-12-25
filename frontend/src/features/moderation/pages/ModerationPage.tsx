import { Gavel, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { ReportHistory } from '@/features/reports/components/ReportHistory';
import { Avatar } from '@/shared/components/Avatar';
import { Badge, ReportBadge } from '@/shared/components/Badge';
import { Button, ButtonLink } from '@/shared/components/Button';
import { SelectField, TextAreaField, TextField } from '@/shared/components/Field';
import { Card, PageHeader } from '@/shared/components/Layout';
import { Modal } from '@/shared/components/Modal';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, FormError, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatInstantDate, formatRange } from '@/shared/lib/dates';
import { optionsOf, reportCategoryLabels, reportStatusLabels } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingDetail, Report, ReportStatus } from '@/shared/types/domain';
import type { DisputeOutcome } from '../api/moderationApi';
import { useDecideMembership, useDisputes, useMembershipRequests, useReports, useResolveDispute, useUpdateReport } from '../hooks/useModeration';

type Section = 'reports' | 'disputes' | 'memberships';
export default function ModerationPage() {
  useDocumentTitle('Moderation');
  const user = useCurrentUser();
  const navigate = useNavigate();
  const param = useParams().section;
  const section: Section = param === 'disputes' || param === 'memberships' ? param : 'reports';
  const disputes = useDisputes();
  const memberships = useMembershipRequests();
  return (
    <>
      <PageHeader title="Moderation" description={user.role === 'ADMIN' ? 'You see every department and club.' : `You look after ${user.moderatedAreas.map((a) => a.name).join(', ')}.`} />
      <Tabs<Section> label="Moderation sections" value={section} onChange={(v) => navigate(v === 'reports' ? '/moderation' : `/moderation/${v}`)} items={[{ value: 'reports', label: 'Reports' }, { value: 'disputes', label: 'Disputes', count: disputes.data?.length }, { value: 'memberships', label: 'Membership requests', count: memberships.data?.length }]} />
      {section === 'reports' && <Reports />}
      {section === 'disputes' && <QueryView query={disputes}>{(rows) => rows.length ? <div className="space-y-4">{rows.map((b) => <Dispute key={b.id} borrowing={b} />)}</div> : <EmptyState icon={<Gavel />} title="No open disputes">Concerns raised on a borrowing appear here.</EmptyState>}</QueryView>}
      {section === 'memberships' && <Memberships query={memberships} />}
    </>
  );
}

const targetPath = (r: Report) => (r.targetType === 'USER' ? `/users/${r.targetId}` : r.targetType === 'ITEM' ? `/items/${r.targetId}` : null);
function Reports() {
  const [status, setStatus] = useState<ReportStatus | ''>('');
  const [page, setPage] = useState(0);
  const [reviewing, setReviewing] = useState<Report>();
  const user = useCurrentUser();
  const closed = (r: Report) => r.status === 'RESOLVED' || r.status === 'DISMISSED' || (r.status === 'ESCALATED' && user.role !== 'ADMIN');
  return (
    <>
      <SelectField label="Status" className="mb-6 max-w-60" value={status} placeholder="All" options={optionsOf(reportStatusLabels)} onChange={(e) => { setStatus(e.target.value as ReportStatus | ''); setPage(0); }} />
      <QueryView query={useReports(status || undefined, page)}>{(data) => data.content.length ? <><div className="space-y-4">{data.content.map((r) => {
        const path = targetPath(r);
        return (
          <Card key={r.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="text-xl">{path ? <Link to={path} className="hover:text-accent">{r.targetLabel}</Link> : r.targetLabel}</h2><p className="mt-1 text-sm text-muted">{reportCategoryLabels[r.category]}{r.area && `, ${r.area.name}`}, reported by {r.reporter.fullName} on {formatInstantDate(r.createdAt)}</p></div>
              <ReportBadge status={r.status} />
            </div>
            <p className="mt-4 text-[15px]">{r.description}</p>
            <ReportHistory report={r} />
            {!closed(r) && <Button size="sm" variant="outline" className="mt-5" onClick={() => setReviewing(r)}>Review</Button>}
          </Card>
        );
      })}</div><Pagination page={data} onChange={setPage} /></> : <EmptyState icon={<ShieldCheck />} title="Nothing to review">New reports from your groups appear here.</EmptyState>}</QueryView>
      {reviewing && <ReviewReport report={reviewing} onClose={() => setReviewing(undefined)} />}
    </>
  );
}
const transitions: Record<ReportStatus, { value: ReportStatus; label: string }[]> = {
  PENDING: [{ value: 'UNDER_REVIEW', label: 'Start reviewing' }, { value: 'RESOLVED', label: 'Resolve' }, { value: 'DISMISSED', label: 'Dismiss' }, { value: 'ESCALATED', label: 'Escalate to an administrator' }],
  UNDER_REVIEW: [{ value: 'RESOLVED', label: 'Resolve' }, { value: 'DISMISSED', label: 'Dismiss' }, { value: 'ESCALATED', label: 'Escalate to an administrator' }],
  ESCALATED: [{ value: 'RESOLVED', label: 'Resolve' }, { value: 'DISMISSED', label: 'Dismiss' }], RESOLVED: [], DISMISSED: [],
};
interface DecisionProps { title: string; intro: string; label: string; options: { value: string; label: string }[]; loading: boolean; error: unknown; deposit?: number; onSubmit: (value: string, note: string, keepDeposit: number) => void; onClose: () => void }
function DecisionDialog({ title, intro, label, options, deposit = 0, loading, error, onSubmit, onClose }: DecisionProps) {
  const [value, setValue] = useState(options[0]?.value ?? '');
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState<string>();
  const [keep, setKeep] = useState('0');
  // The deposit is divided only when the loan ends as returned.
  const divides = deposit > 0 && value === 'RETURNED';
  const kept = divides ? Number(keep || 0) : 0;
  const keepProblem = Number.isInteger(kept) && kept >= 0 && kept <= deposit ? undefined : `Enter a whole amount from ৳0 to ${formatMoney(deposit)}.`;
  return (
    <Modal title={title} onClose={onClose}><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (note.trim().length < 5) setProblem('Write at least 5 characters.'); else if (!keepProblem) { setProblem(undefined); onSubmit(value, note.trim(), kept); } }}>
      <p className="text-sm text-muted">{intro}</p>
      <SelectField label={label} options={options} value={value} onChange={(e) => setValue(e.target.value)} />
      {divides && <TextField label="Deposit for the owner, in taka" type="number" inputMode="numeric" min={0} max={deposit} value={keep} onChange={(e) => setKeep(e.target.value)} error={keepProblem} hint={`Out of ${formatMoney(deposit)}, for damage or loss. The borrower gets ${formatMoney(deposit - kept)} back.`} />}
      <TextAreaField label="Note" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} error={problem} />
      <FormError error={error} /><Button type="submit" className="w-full" loading={loading}>Save decision</Button>
    </form></Modal>
  );
}
function ReviewReport({ report, onClose }: { report: Report; onClose: () => void }) {
  const update = useUpdateReport(onClose);
  return <DecisionDialog title="Review report" intro="Your note stays in the report’s history. The person who reported can read it." label="Decision" options={transitions[report.status]} loading={update.isPending} error={update.error} onClose={onClose} onSubmit={(status, note) => update.mutate({ id: report.id, status: status as ReportStatus, note })} />;
}
function Dispute({ borrowing: b }: { borrowing: BorrowingDetail }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const resolve = useResolveDispute(close);
  return (
    <Card>
      <h2 className="text-xl">{b.item.title}</h2>
      <p className="mt-1 text-sm text-muted">{b.item.area.name}, {formatRange(b.startDate, b.returnDate)}. Owner: {b.owner.fullName}. Borrower: {b.borrower.fullName}.</p>
      <p className="mt-4 text-[15px]">{b.disputeReason}</p>
      <div className="mt-5 flex flex-wrap gap-2"><Button size="sm" onClick={() => setOpen(true)}>Resolve</Button><ButtonLink to={`/borrowings/${b.id}`} size="sm" variant="outline">See the borrowing</ButtonLink></div>
      {open && <DecisionDialog title="Resolve dispute" intro="Both people see your note." label="Outcome" onClose={close} loading={resolve.isPending} error={resolve.error} deposit={b.payment?.deposit} onSubmit={(outcome, note, keepDeposit) => resolve.mutate({ id: b.id, outcome: outcome as DisputeOutcome, note, keepDeposit })}
        options={[{ value: 'RETURNED', label: 'Item is back, pay the owner' }, { value: 'BORROWED', label: 'Loan continues' }, { value: 'CANCELLED', label: 'Cancel and refund the borrower' }]} />}
    </Card>
  );
}
function Memberships({ query }: { query: ReturnType<typeof useMembershipRequests> }) {
  const decide = useDecideMembership();
  return <QueryView query={query}>{(rows) => rows.length ? <ul className="space-y-3">{rows.map((r) => (
    <li key={r.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-5"><Avatar name={r.user.fullName} url={r.user.avatarUrl} />
      <div className="min-w-52 flex-1"><p className="flex flex-wrap items-center gap-2"><Link to={`/users/${r.user.id}`} className="font-medium hover:text-accent">{r.user.fullName}</Link><Badge>{r.area.name}</Badge></p><p className="mt-1.5 text-sm text-muted">{r.message || 'No message.'}</p></div>
      <div className="flex gap-2"><Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ id: r.id, status: 'ACTIVE' })}>Approve</Button><Button size="sm" variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ id: r.id, status: 'REJECTED' })}>Decline</Button></div></li>
  ))}</ul> : <EmptyState icon={<UserPlus />} title="No requests waiting">People who ask to join a club that needs approval appear here.</EmptyState>}</QueryView>;
}
