import { ReportBadge } from '@/shared/components/Badge';
import { formatDateTime } from '@/shared/lib/dates';
import type { Report } from '@/shared/types/domain';

export function ReportHistory({ report }: { report: Report }) {
  if (!report.history.length) return null;
  return <ol className="mt-4 space-y-3 border-t border-border pt-4 text-sm">{report.history.map((h) => <li key={h.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><ReportBadge status={h.status} /><span className="flex-1">{h.note}</span><span className="text-[13px] text-muted">{h.actor.fullName}, {formatDateTime(h.createdAt)}</span></li>)}</ol>;
}
