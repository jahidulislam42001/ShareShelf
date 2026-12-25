import { Boxes } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ListingBadge } from '@/shared/components/Badge';
import { Button, ButtonLink } from '@/shared/components/Button';
import { ItemPicture } from '@/shared/components/ItemArt';
import { PageHeader } from '@/shared/components/Layout';
import { ConfirmDialog } from '@/shared/components/Modal';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatMoney } from '@/shared/lib/money';
import type { ItemSummary, ListingStatus } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import { useMyItems, useSetListingStatus } from '../hooks/useItems';

type Filter = 'ALL' | ListingStatus;
const tabs: { value: Filter; label: string }[] = [{ value: 'ALL', label: 'All' }, { value: 'AVAILABLE', label: 'Available' }, { value: 'PAUSED', label: 'Paused' }, { value: 'DRAFT', label: 'Drafts' }, { value: 'ARCHIVED', label: 'Archived' }, { value: 'REMOVED', label: 'Taken down' }];
export default function MyItemsPage() {
  useDocumentTitle('My items');
  const [filter, setFilter] = useState<Filter>('ALL');
  const [page, setPage] = useState(0);
  const [archiving, setArchiving] = useState<ItemSummary>();
  const items = useMyItems(filter === 'ALL' ? undefined : filter, page);
  const setStatus = useSetListingStatus();
  return (
    <>
      <PageHeader title="My items" description="Pause a listing when you need the item yourself. Archive it when you no longer want to lend it." />
      <Tabs label="Listing status" items={tabs} value={filter} onChange={(v) => { setFilter(v); setPage(0); }} />
      <QueryView query={items}>
        {(data) => data.content.length === 0 ? <EmptyState icon={<Boxes />} title={filter === 'ALL' ? 'Your shelf is empty' : 'Nothing in this list'} action={<ButtonLink to="/items/new">List an item</ButtonLink>}>Start with something you use once or twice a year. It can earn the rest of the time.</EmptyState> : (
          <>
            <ul className="space-y-3">{data.content.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-4">
                <ItemPicture url={item.coverImageUrl} slug={item.category.slug} alt={item.title} className="size-20 shrink-0 rounded-xl" />
                <div className="min-w-48 flex-1">
                  <Link to={`/items/${item.id}`} className="font-semibold text-lg hover:text-accent">{item.title}</Link>
                  <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted"><ListingBadge status={item.status} />{item.area.name}, {plural(item.requestCount, 'request')}</p>
                  <p className="mt-1.5 text-sm"><span className="font-semibold">{formatMoney(item.pricePerDay)}</span><span className="text-muted"> a day{item.earned > 0 && ', '}</span>{item.earned > 0 && <span className="font-medium text-success">{formatMoney(item.earned)} earned</span>}</p>
                </div>
                {item.status === 'REMOVED' ? <ButtonLink to={`/items/${item.id}`} variant="outline" size="sm">See why</ButtonLink> : <div className="flex flex-wrap gap-2">
                  {item.status !== 'ARCHIVED' && <ButtonLink to={`/items/${item.id}/edit`} variant="outline" size="sm">Edit</ButtonLink>}
                  {item.status === 'AVAILABLE' && <Button variant="outline" size="sm" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: item.id, status: 'PAUSED' })}>Pause</Button>}
                  {item.status === 'PAUSED' && <Button size="sm" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: item.id, status: 'AVAILABLE' })}>Resume</Button>}
                  {item.status === 'DRAFT' && <Button size="sm" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: item.id, status: 'AVAILABLE' })}>Publish</Button>}
                  {item.status === 'ARCHIVED' ? <Button variant="outline" size="sm" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: item.id, status: 'PAUSED' })}>Restore</Button> : <Button variant="ghost" size="sm" onClick={() => setArchiving(item)}>Archive</Button>}
                </div>}
              </li>
            ))}</ul>
            <Pagination page={data} onChange={setPage} />
          </>
        )}
      </QueryView>
      {archiving && <ConfirmDialog title="Archive this listing?" confirmLabel="Archive listing" loading={setStatus.isPending} onClose={() => setArchiving(undefined)}
        onConfirm={() => setStatus.mutate({ id: archiving.id, status: 'ARCHIVED' }, { onSettled: () => setArchiving(undefined) })}><p>{archiving.title} disappears from search. Its borrowing history stays, and you can restore it later.</p></ConfirmDialog>}
    </>
  );
}
