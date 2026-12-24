import { ArrowLeftRight } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ButtonLink } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { BorrowingGroup, Direction } from '../api/borrowingApi';
import { BorrowingRow } from '../components/BorrowingRow';
import { useBorrowings } from '../hooks/useBorrowing';

export default function BorrowingsPage() {
  useDocumentTitle('Borrowing and lending');
  const [params, setParams] = useSearchParams();
  const side: Direction = params.get('side') === 'lending' ? 'incoming' : 'outgoing';
  const [group, setGroup] = useState<BorrowingGroup>('ACTIVE');
  const [page, setPage] = useState(0);
  return (
    <>
      <PageHeader title="Borrowing and lending" action={
        <div role="group" aria-label="Your side" className="flex rounded-xl border border-border bg-surface p-1">
          {([['outgoing', 'Borrowing'], ['incoming', 'Lending']] as const).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={side === value} onClick={() => { setParams(value === 'incoming' ? { side: 'lending' } : {}); setPage(0); }} className={`h-10 rounded-lg px-5 text-sm font-semibold transition ${side === value ? 'bg-cta text-on-brand' : 'text-muted hover:text-text'}`}>{label}</button>
          ))}
        </div>} />
      <Tabs label="Which borrowings" value={group} onChange={(v) => { setGroup(v); setPage(0); }} items={[{ value: 'ACTIVE', label: 'Open' }, { value: 'PAST', label: 'History' }]} />
      <QueryView query={useBorrowings(side, group, page)}>
        {(data) => data.content.length ? <><ul className="space-y-3">{data.content.map((b) => <BorrowingRow key={b.id} borrowing={b} side={side} />)}</ul><Pagination page={data} onChange={setPage} /></>
          : <EmptyState icon={<ArrowLeftRight />} title={group === 'PAST' ? 'No history yet' : side === 'incoming' ? 'No open requests' : 'You’re not borrowing anything'} action={side === 'incoming' ? <ButtonLink to="/items/new">List an item</ButtonLink> : <ButtonLink to="/browse">Browse items</ButtonLink>}>{side === 'incoming' ? 'Requests for your items appear here.' : 'Items you ask for appear here.'}</EmptyState>}
      </QueryView>
    </>
  );
}
