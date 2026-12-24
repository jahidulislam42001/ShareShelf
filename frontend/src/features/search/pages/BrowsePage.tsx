import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { Button, ButtonLink } from '@/shared/components/Button';
import { toolbarInputClass } from '@/shared/components/Field';
import { SceneBanner } from '@/shared/components/Layout';
import { Modal } from '@/shared/components/Modal';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { university } from '@/shared/config/university';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';
import { FilterPanel } from '../components/FilterPanel';
import { useItemSearch, useSearchFilters } from '../hooks/useItemSearch';

export default function BrowsePage() {
  useDocumentTitle('Browse items');
  const { user } = useAuth();
  const search = useSearchFilters();
  const { filters, update, clear, activeCount } = search;
  const [text, setText] = useState(filters.q);
  const [showFilters, setShowFilters] = useState(false);
  const debounced = useDebounced(text.trim());
  useEffect(() => { if (debounced !== filters.q) update({ q: debounced }); }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps -- only typing drives the URL here
  const results = useItemSearch({ ...filters, areaId: filters.areaId || undefined, available: filters.available || undefined, maxPrice: filters.maxPrice || undefined, q: filters.q || undefined });
  const changePage = (page: number) => { update({ page: page ? String(page + 1) : null }); window.scrollTo({ top: 0 }); };
  return (
    <>
      <SceneBanner title={user ? `On campus at ${university.shortName}` : 'Browse items'} description={user ? 'Borrow for a few days instead of buying. Your department comes first.' : `Borrow for a few days instead of buying, from verified ${university.shortName} students.`} />
      <div className="mb-8 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search items" placeholder="Try calculator, tent or drill" className={cn(toolbarInputClass, 'w-full pl-11')} />
        </div>
        <select aria-label="Sort by" value={filters.sort} onChange={(e) => update({ sort: e.target.value })} className={cn(toolbarInputClass, 'pr-8')}>
          <option value="NEAREST">My department first</option><option value="PRICE">Lowest price</option><option value="NEWEST">Newest first</option><option value="POPULAR">Most requested</option>
        </select>
        <Button variant="outline" className="h-12 lg:hidden" icon={<SlidersHorizontal size={16} />} onClick={() => setShowFilters(true)}>Filters{activeCount > 0 && ` (${activeCount})`}</Button>
      </div>
      <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside aria-label="Filters" className="hidden lg:block"><FilterPanel search={search} /></aside>
        <div className={cn('transition-opacity', results.isPlaceholderData && 'opacity-60')}>
          <QueryView query={results} loading={<LoadingBlock rows={2} className="h-80" />}>
            {(page) => page.content.length ? (
              <><p className="mb-4 text-sm text-muted" aria-live="polite">{plural(page.totalElements, 'item')}</p><ItemGrid items={page.content} /><Pagination page={page} onChange={changePage} /></>
            ) : (
              <EmptyState icon={<Search />} title="Nothing here yet" action={activeCount || filters.q ? <Button variant="outline" onClick={() => { setText(''); clear(); }}>Clear search and filters</Button> : <ButtonLink to="/items/new">List an item</ButtonLink>}>No shared item matches. Try another word or fewer filters.</EmptyState>
            )}
          </QueryView>
        </div>
      </div>
      {showFilters && <Modal title="Filters" onClose={() => setShowFilters(false)}><FilterPanel search={search} /><Button className="mt-6 w-full" onClick={() => setShowFilters(false)}>Show {results.data ? plural(results.data.totalElements, 'item') : 'items'}</Button></Modal>}
    </>
  );
}
