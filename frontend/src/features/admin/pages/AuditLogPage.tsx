import { useState } from 'react';
import { PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/dates';
import { useAuditLogs } from '../hooks/useAdmin';

const readable = (action: string) => { const s = action.replaceAll('_', ' ').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
export default function AuditLogPage() {
  useDocumentTitle('Audit log');
  const [page, setPage] = useState(0);
  return (
    <>
      <PageHeader title="Audit log" description="Administrative and moderation actions, newest first." />
      <QueryView query={useAuditLogs(page)}>{(data) => data.content.length ? <>
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface"><table className="w-full min-w-160 text-left text-sm"><thead className="border-b border-border text-muted"><tr>{['Action', 'Details', 'By', 'When'].map((h) => <th key={h} className="px-5 py-3.5 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">{data.content.map((l) => <tr key={l.id}><td className="px-5 py-3.5 font-medium">{readable(l.action)}</td><td className="px-5 py-3.5">{l.detail}</td><td className="px-5 py-3.5">{l.actor.fullName}</td><td className="px-5 py-3.5 whitespace-nowrap text-muted">{formatDateTime(l.createdAt)}</td></tr>)}</tbody></table></div>
        <Pagination page={data} onChange={setPage} /></> : <EmptyState title="Nothing logged yet" />}</QueryView>
    </>
  );
}
