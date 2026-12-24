import { Card, CardTitle, PageHeader } from '@/shared/components/Layout';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useStatistics } from '../hooks/useAdmin';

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
export default function StatisticsPage() {
  useDocumentTitle('Statistics');
  return (
    <>
      <PageHeader title="Platform statistics" description="Counted from live records each time you open this page." />
      <QueryView query={useStatistics()} loading={<LoadingBlock rows={2} className="h-44" />}>
        {(s) => (
          <div className="space-y-6">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
              {([['Members', s.totalMembers], ['Active members', s.activeMembers], ['Departments and clubs', s.totalCommunities], ['Listings', s.totalListings], ['Available items', s.availableItems], ['On loan now', s.activeBorrowings], ['Completed loans', s.completedBorrowings], ['Overdue', s.overdueBorrowings]] as const).map(([label, value]) => (
                <div key={label} className="flex flex-col bg-surface p-6"><dt className="text-sm text-muted">{label}</dt><dd className="mt-2 text-4xl font-bold tracking-tight">{value}</dd></div>
              ))}
            </dl>
            <div className="grid gap-6 lg:grid-cols-2"><Ranking title="Popular categories" unit="Listings per category" rows={s.popularCategories} /><Ranking title="Active departments and clubs" unit="Borrowing requests per group" rows={s.activeCommunities} /></div>
          </div>
        )}
      </QueryView>
    </>
  );
}
