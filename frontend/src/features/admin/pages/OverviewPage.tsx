import { Link } from 'react-router-dom';
import { ButtonLink } from '@/shared/components/Button';
import { Card, CardTitle, SceneBanner } from '@/shared/components/Layout';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { timeAgo } from '@/shared/lib/dates';
import { auditActionLabel } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import { plural } from '@/shared/utils/plural';
import { NeedsAttention, queueTotal } from '../components/NeedsAttention';
import { useAuditLogs, useStaffQueue, useStatistics } from '../hooks/useAdmin';

function Ranking({ title, unit, rows }: { title: string; unit: string; rows: { id: string; name: string; count: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Card><CardTitle>{title}</CardTitle>
      {rows.length === 0 ? <p className="text-muted">No data yet.</p> : (
        <table className="w-full text-sm"><thead className="sr-only"><tr><th>Name</th><th>{unit}</th></tr></thead><tbody>{rows.map((r) => (
          <tr key={r.id}><th scope="row" className="w-2/5 py-2 pr-4 text-left font-normal">{r.name}</th>
            <td className="py-2"><div className="flex items-center gap-3"><div className="flex-1"><div className="h-3.5 rounded-r bg-[#f54a00]" style={{ width: `${(r.count / max) * 100}%` }} /></div><span className="w-6 text-right font-medium tabular-nums">{r.count}</span></div></td></tr>
        ))}</tbody></table>
      )}
      <p className="mt-3 text-[13px] text-muted">{unit}</p>
    </Card>
  );
}
function LatestActivity() {
  return (
    <Card>
      <CardTitle action={<ButtonLink to="/admin/audit-logs" size="sm" variant="outline">See all</ButtonLink>}>Latest activity</CardTitle>
      <QueryView query={useAuditLogs(0)}>{(data) => data.content.length ? (
        <ul className="divide-y divide-border">{data.content.slice(0, 5).map((l) => (
          <li key={l.id} className="py-3.5"><p className="flex justify-between gap-4"><span className="font-medium">{auditActionLabel(l.action)}</span><span className="shrink-0 text-[13px] text-muted">{timeAgo(l.createdAt)}</span></p><p className="mt-0.5 truncate text-sm text-muted">{l.detail.replace(/\.$/, '')}, by {l.actor.fullName}</p></li>
        ))}</ul>
      ) : <p className="text-muted">Nothing yet.</p>}</QueryView>
    </Card>
  );
}
export default function OverviewPage() {
  useDocumentTitle('Admin dashboard');
  const queue = useStaffQueue();
  const waiting = queue.data && queueTotal(queue.data);
  return (
    <div className="space-y-6">
      <SceneBanner title="Admin dashboard" description={waiting === undefined ? 'What is happening on ShareShelf.' : waiting ? `${plural(waiting, 'decision')} ${waiting === 1 ? 'is' : 'are'} waiting for you.` : 'Nothing is waiting for you right now.'} />
      <QueryView query={useStatistics()} loading={<LoadingBlock rows={2} className="h-44" />}>
        {(s) => (
          <>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
              {([['Students', s.students], ['Verified students', s.verifiedStudents], ['Listings', s.totalListings], ['Available items', s.availableItems], ['On loan now', s.activeBorrowings], ['Overdue', s.overdueBorrowings], ['Money on hold', formatMoney(s.moneyHeld)], ['Paid out to owners', formatMoney(s.moneyReleased)]] as const).map(([label, value]) => (
                <div key={label} className="flex flex-col bg-surface p-5 sm:p-6"><dt className="text-sm text-muted">{label}</dt><dd className="mt-2 text-[clamp(1.6rem,3vw,2.25rem)] leading-tight font-bold tracking-tight tabular-nums">{value}</dd></div>
              ))}
            </dl>
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              <Card><CardTitle>Needs a decision</CardTitle><QueryView query={queue}>{(q) => <NeedsAttention queue={q} />}</QueryView></Card>
              <LatestActivity />
              <Ranking title="Popular categories" unit="Listings per category" rows={s.popularCategories} />
              <Ranking title="Active departments and clubs" unit="Borrowing requests per group" rows={s.activeCommunities} />
            </div>
          </>
        )}
      </QueryView>
      <p className="text-center text-sm text-muted">Want to see what students see? <Link to="/browse" className="font-semibold text-accent hover:underline">Browse the items</Link></p>
    </div>
  );
}
