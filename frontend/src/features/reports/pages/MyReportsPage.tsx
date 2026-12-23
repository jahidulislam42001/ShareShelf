import { Flag } from 'lucide-react';
import { ReportBadge } from '@/shared/components/Badge';
import { Card, PageHeader } from '@/shared/components/Layout';
import { EmptyState, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatInstantDate } from '@/shared/lib/dates';
import { reportCategoryLabels } from '@/shared/lib/labels';
import { ReportHistory } from '../components/ReportHistory';
import { useMyReports } from '../hooks/useReports';

export default function MyReportsPage() {
  useDocumentTitle('My reports');
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My reports" description="Follow what happened to the things you reported." />
      <QueryView query={useMyReports()}>{(reports) => reports.length ? <div className="space-y-4">{reports.map((r) => (
        <Card key={r.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl tracking-normal">{r.targetLabel}</h2><p className="mt-1 text-sm text-muted">{reportCategoryLabels[r.category]}, {formatInstantDate(r.createdAt)}</p></div><ReportBadge status={r.status} /></div><p className="mt-4 text-[15px]">{r.description}</p><ReportHistory report={r} /></Card>
      ))}</div> : <EmptyState icon={<Flag />} title="No reports">You can report a listing, a person or a borrowing from its page.</EmptyState>}</QueryView>
    </div>
  );
}
