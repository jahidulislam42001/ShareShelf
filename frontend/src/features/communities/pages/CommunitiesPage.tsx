import { GraduationCap, Lock, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toolbarInputClass } from '@/shared/components/Field';
import { SceneBanner } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { areaTypeLabels } from '@/shared/lib/labels';
import type { Community } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';
import { MembershipActions } from '../components/MembershipActions';
import { useCommunities } from '../hooks/useCommunities';

function CommunityCard({ community, canJoin }: { community: Community; canJoin: boolean }) {
  return (
    <article className="lift relative flex flex-col rounded-2xl border border-border bg-surface p-6">
      <p className="text-[13px] text-muted">{areaTypeLabels[community.type]}</p>
      <h2 className="mt-2 text-2xl tracking-normal"><Link to={`/communities/${community.id}`} className="after:absolute after:inset-0 hover:text-accent">{community.name}</Link></h2>
      <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{community.description}</p>
      <p className="mt-4 mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"><span>{plural(community.memberCount, 'member')}</span><span>{plural(community.itemCount, 'item')} you can see</span>{community.joinPolicy === 'APPROVAL_REQUIRED' && <span className="flex items-center gap-1 text-muted"><Lock size={13} />Approval needed</span>}</p>
      {canJoin && <div className="mt-auto border-t border-border pt-4"><MembershipActions community={community} /></div>}
    </article>
  );
}
export default function CommunitiesPage() {
  useDocumentTitle('Departments and clubs');
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [view, setView] = useState<'all' | 'nearby'>('all');
  const [page, setPage] = useState(0);
  const q = useDebounced(text.trim());
  const communities = useCommunities({ q, nearby: view === 'nearby' || undefined, page });
  return (
    <>
      <SceneBanner title="Departments and clubs" description={user && !user.student ? 'What students see when they look for their groups.' : 'Join the groups you’re part of to see and share items there.'} />
      {user?.primaryArea && <Tabs label="Which groups" value={view} onChange={(v) => { setView(v); setPage(0); }} items={[{ value: 'all', label: 'All' }, { value: 'nearby', label: 'Related to mine' }]} />}
      <div className="mb-8 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1"><Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input type="search" aria-label="Search departments and clubs" placeholder="Search by name" value={text} onChange={(e) => { setText(e.target.value); setPage(0); }} className={cn(toolbarInputClass, 'w-full pl-11')} /></div>
      </div>
      <QueryView query={communities} loading={<LoadingBlock rows={2} className="h-56" />}>
        {(data) => data.content.length ? <><div className="grid gap-5 md:grid-cols-2">{data.content.map((c) => <CommunityCard key={c.id} community={c} canJoin={!user || !!user.student} />)}</div><Pagination page={data} onChange={setPage} /></>
          : <EmptyState icon={<GraduationCap />} title="Nothing found">Try another name.</EmptyState>}
      </QueryView>
    </>
  );
}
