import { Lock, MapPinned, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAreas } from '@/features/areas/hooks/useAreas';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toolbarInputClass } from '@/shared/components/Field';
import { SceneBanner } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { Community } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';
import { MembershipActions } from '../components/MembershipActions';
import { useCommunities } from '../hooks/useCommunities';

function CommunityCard({ community }: { community: Community }) {
  return (
    <article className="lift relative flex flex-col rounded-2xl border border-border bg-surface p-6">
      <p className="text-[13px] text-muted">{community.path.slice(1).map((a) => a.name).join(' › ')}</p>
      <h2 className="mt-2 text-2xl tracking-normal"><Link to={`/communities/${community.id}`} className="after:absolute after:inset-0 hover:text-accent">{community.name}</Link></h2>
      <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{community.description}</p>
      <p className="mt-4 mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"><span>{plural(community.memberCount, 'member')}</span><span>{plural(community.itemCount, 'item')} you can see</span>{community.joinPolicy === 'APPROVAL_REQUIRED' && <span className="flex items-center gap-1 text-muted"><Lock size={13} />Approval needed</span>}</p>
      <div className="mt-auto border-t border-border pt-4"><MembershipActions community={community} /></div>
    </article>
  );
}
export default function CommunitiesPage() {
  useDocumentTitle('Communities');
  const { user } = useAuth();
  const areas = useAreas();
  const [text, setText] = useState('');
  const [areaId, setAreaId] = useState('');
  const [view, setView] = useState<'all' | 'nearby'>('all');
  const [page, setPage] = useState(0);
  const q = useDebounced(text.trim());
  const communities = useCommunities({ q, areaId: areaId || undefined, nearby: view === 'nearby' || undefined, page });
  const cities = (areas.data ?? []).filter((a) => a.type === 'CITY' || (a.type === 'RESIDENTIAL_AREA' && a.childCount > 0));
  return (
    <>
      <SceneBanner title="Communities" description="A community is a neighbourhood or residential area. Join the ones you’re part of to see and share items there." />
      {user?.primaryArea && <Tabs label="Which communities" value={view} onChange={(v) => { setView(v); setPage(0); }} items={[{ value: 'all', label: 'All communities' }, { value: 'nearby', label: `Near ${user.primaryArea.name}` }]} />}
      <div className="mb-8 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1"><Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input type="search" aria-label="Search communities" placeholder="Search by name" value={text} onChange={(e) => { setText(e.target.value); setPage(0); }} className={cn(toolbarInputClass, 'w-full pl-11')} /></div>
        <select aria-label="Within area" value={areaId} onChange={(e) => { setAreaId(e.target.value); setPage(0); }} className={cn(toolbarInputClass, 'pr-8')}>
          <option value="">Anywhere</option>{cities.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>
      <QueryView query={communities} loading={<LoadingBlock rows={2} className="h-56" />}>
        {(data) => data.content.length ? <><div className="grid gap-5 md:grid-cols-2">{data.content.map((c) => <CommunityCard key={c.id} community={c} />)}</div><Pagination page={data} onChange={setPage} /></>
          : <EmptyState icon={<MapPinned />} title="No community found">Try another name or a wider area.</EmptyState>}
      </QueryView>
    </>
  );
}
