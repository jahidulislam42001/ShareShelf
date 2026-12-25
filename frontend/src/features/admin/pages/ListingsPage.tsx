import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ListingModeration } from '@/features/moderation/components/ListingModeration';
import { ListingBadge } from '@/shared/components/Badge';
import { SelectField, TextField } from '@/shared/components/Field';
import { ItemPicture } from '@/shared/components/ItemArt';
import { PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, QueryView } from '@/shared/components/States';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { listingStatusLabels, optionsOf } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import { useAdminListings } from '../hooks/useAdmin';

const statuses = optionsOf(listingStatusLabels).filter((o) => o.value !== 'DRAFT');
export default function ListingsPage() {
  useDocumentTitle('Listings');
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const listings = useAdminListings({ q: useDebounced(text.trim()), status, page });
  return (
    <>
      <PageHeader title="Listings" description="Take down a listing that breaks the rules. The owner is told why." />
      <div className="mb-6 grid gap-4 sm:grid-cols-[2fr_1fr]">
        <TextField label="Search" type="search" placeholder="Item or owner" value={text} onChange={(e) => { setText(e.target.value); setPage(0); }} />
        <SelectField label="Status" placeholder="All" options={statuses} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} />
      </div>
      <QueryView query={listings}>{(data) => data.content.length ? <><ul className="divide-y divide-border rounded-2xl border border-border bg-surface">{data.content.map((i) => (
        <li key={i.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-6">
          <ItemPicture url={i.coverImageUrl} slug={i.categorySlug} alt={i.title} className="size-14 shrink-0 rounded-xl" />
          <div className="min-w-48 flex-1"><Link to={`/items/${i.id}`} className="font-medium hover:text-accent">{i.title}</Link><p className="text-sm text-muted">{i.owner.fullName}, {i.area.name}, {formatMoney(i.pricePerDay)} a day</p>{i.removalReason && <p className="mt-1 text-sm text-danger">{i.removalReason}</p>}</div>
          <ListingBadge status={i.status} /><ListingModeration id={i.id} title={i.title} status={i.status} />
        </li>
      ))}</ul><Pagination page={data} onChange={setPage} /></> : <EmptyState title="No listings match">Try another word or status.</EmptyState>}</QueryView>
    </>
  );
}
