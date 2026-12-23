import { Check, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { useItemSearch } from '@/features/search/hooks/useItemSearch';
import { Avatar } from '@/shared/components/Avatar';
import { Badge } from '@/shared/components/Badge';
import { ButtonLink } from '@/shared/components/Button';
import { Card, CardTitle, PageHeader } from '@/shared/components/Layout';
import { Pagination } from '@/shared/components/Pagination';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { CommunityDetail, UserRef } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import { MembershipActions } from '../components/MembershipActions';
import { useCommunity, useCommunityMembers } from '../hooks/useCommunities';

export default function CommunityPage() {
  const { id = '' } = useParams();
  return <QueryView query={useCommunity(id)} loading={<LoadingBlock className="h-40" />}>{(c) => <CommunityView key={c.id} community={c} />}</QueryView>;
}
const Person = ({ user }: { user: UserRef }) => <Link to={`/users/${user.id}`} className="flex items-center gap-3 text-[15px] hover:text-accent"><Avatar name={user.fullName} url={user.avatarUrl} size="sm" />{user.fullName}</Link>;

function CommunityView({ community }: { community: CommunityDetail }) {
  useDocumentTitle(community.name);
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [memberPage, setMemberPage] = useState(0);
  const items = useItemSearch({ areaId: community.id, sort: 'NEWEST', page, size: 6 });
  const isMember = community.myMembership?.status === 'ACTIVE';
  const members = useCommunityMembers(community.id, memberPage, !!user && isMember);
  return (
    <>
      <p className="mb-3 text-sm text-muted">{community.path.map((a) => a.name).join(' › ')}</p>
      <PageHeader title={community.name} description={community.description} action={<MembershipActions community={community} size="md" />} />
      <p className="-mt-3 mb-10 flex flex-wrap items-center gap-3 text-[15px]"><span>{plural(community.memberCount, 'member')}</span>{community.joinPolicy === 'APPROVAL_REQUIRED' && <Badge><Lock size={12} />New members need approval</Badge>}</p>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_19rem]">
        <section className="min-w-0">
          <h2 className="mb-5 text-2xl">Shared here</h2>
          <QueryView query={items} loading={<LoadingBlock rows={1} className="h-80" />}>
            {(data) => data.content.length ? <><div className="[&>div]:lg:grid-cols-2"><ItemGrid items={data.content} /></div><Pagination page={data} onChange={setPage} /></>
              : <EmptyState title="Nothing on this shelf yet" action={isMember ? <ButtonLink to="/items/new">List the first item</ButtonLink> : undefined}>{isMember ? 'Be the first to share something with your neighbours.' : 'Members may share items that only this community can see.'}</EmptyState>}
          </QueryView>
        </section>
        <div className="space-y-5">
          {community.rules.length > 0 && <Card><CardTitle>Community rules</CardTitle><ul className="space-y-3 text-sm leading-relaxed">{community.rules.map((r) => <li key={r} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-accent" />{r}</li>)}</ul></Card>}
          <Card><CardTitle>Moderators</CardTitle>{community.moderators.length ? <div className="space-y-3">{community.moderators.map((m) => <Person key={m.id} user={m} />)}</div> : <p className="text-sm text-muted">Administrators look after this community for now.</p>}</Card>
          {community.neighbors.length > 0 && <Card><CardTitle>Nearby</CardTitle><div className="flex flex-wrap gap-2">{community.neighbors.map((n) => <Link key={n.id} to={`/communities/${n.id}`} className="rounded-full border border-border px-4 py-2 text-sm hover:border-gold">{n.name}</Link>)}</div></Card>}
          {isMember && members.data && <Card><CardTitle>Members</CardTitle><div className="space-y-3">{members.data.content.map((m) => <Person key={m.id} user={m} />)}</div><Pagination page={members.data} onChange={setMemberPage} /></Card>}
        </div>
      </div>
    </>
  );
}
