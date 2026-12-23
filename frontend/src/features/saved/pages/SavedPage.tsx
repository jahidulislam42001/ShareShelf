import { Bookmark } from 'lucide-react';
import { useState } from 'react';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { ButtonLink } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useSavedItems } from '../hooks/useSaved';

export default function SavedPage() {
  useDocumentTitle('Saved items');
  const [page, setPage] = useState(0);
  return (
    <>
      <PageHeader title="Saved items" description="We tell you when a paused item becomes available again." />
      <QueryView query={useSavedItems(page)} loading={<LoadingBlock rows={1} className="h-80" />}>
        {(data) => data.content.length ? <><ItemGrid items={data.content} /><Pagination page={data} onChange={setPage} /></> : <EmptyState icon={<Bookmark />} title="Nothing saved yet" action={<ButtonLink to="/browse">Browse items</ButtonLink>}>Use the bookmark on an item to keep it here.</EmptyState>}
      </QueryView>
    </>
  );
}
