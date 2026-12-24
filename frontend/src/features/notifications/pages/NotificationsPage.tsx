import { Bell } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { timeAgo } from '@/shared/lib/dates';
import type { Notification } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from '../hooks/useNotifications';

export default function NotificationsPage() {
  useDocumentTitle('Notifications');
  const [view, setView] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(0);
  const navigate = useNavigate();
  const unread = useUnreadCount(true).data ?? 0;
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const open = (n: Notification) => { if (!n.read) markRead.mutate(n.id); if (n.link) navigate(n.link); };
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Notifications" action={<Button variant="outline" size="sm" disabled={!unread} loading={markAll.isPending} onClick={() => markAll.mutate(undefined)}>Mark all as read</Button>} />
      <Tabs label="Which notifications" value={view} onChange={(v) => { setView(v); setPage(0); }} items={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread', count: unread }]} />
      <QueryView query={useNotifications(view === 'unread', page)}>
        {(data) => data.content.length ? <><ul className="space-y-2">{data.content.map((n) => (
          <li key={n.id}><button type="button" onClick={() => open(n)} className={cn('flex w-full gap-4 rounded-2xl border p-5 text-left transition hover:border-brand/60', n.read ? 'border-border' : 'border-brand/40 bg-surface')}>
            <span className={cn('mt-2 size-2.5 shrink-0 rounded-full', n.read ? 'bg-border' : 'bg-brand')}><span className="sr-only">{n.read ? 'Read' : 'Unread'}</span></span>
            <span className="flex-1"><span className={cn('block', !n.read && 'font-medium')}>{n.title}</span><span className="mt-1 block text-sm text-muted">{n.body}</span></span>
            <span className="shrink-0 text-[13px] text-muted">{timeAgo(n.createdAt)}</span>
          </button></li>
        ))}</ul><Pagination page={data} onChange={setPage} /></> : <EmptyState icon={<Bell />} title="You’re all caught up">Requests, reminders and reviews appear here.</EmptyState>}
      </QueryView>
    </div>
  );
}
