import { BadgeCheck, Ban, Flag } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { useOwnerItems } from '@/features/items/hooks/useItems';
import { ReportDialog } from '@/features/reports/components/ReportDialog';
import { ReviewList } from '@/features/reviews/components/ReviewList';
import { Avatar } from '@/shared/components/Avatar';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { Card, CardTitle } from '@/shared/components/Layout';
import { ConfirmDialog } from '@/shared/components/Modal';
import { Rating } from '@/shared/components/Stars';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatInstantDate } from '@/shared/lib/dates';
import type { PublicProfile } from '@/shared/types/domain';
import { useBlockUser, usePublicProfile, useUnblockUser } from '../hooks/useProfile';

export default function PublicProfilePage() {
  const { id = '' } = useParams();
  return <QueryView query={usePublicProfile(id)} loading={<LoadingBlock className="h-40" />}>{(p) => <ProfileView key={p.id} profile={p} />}</QueryView>;
}
function ProfileView({ profile: p }: { profile: PublicProfile }) {
  useDocumentTitle(p.fullName);
  const { user } = useAuth();
  const items = useOwnerItems(p.id);
  const [dialog, setDialog] = useState<'block' | 'report'>();
  const close = () => setDialog(undefined);
  const block = useBlockUser(close);
  const unblock = useUnblockUser();
  return (
    <>
      <Card className="mb-8">
        <div className="flex flex-wrap items-start gap-6">
          <Avatar name={p.fullName} url={p.avatarUrl} size="lg" />
          <div className="min-w-60 flex-1">
            <h1 className="text-[clamp(1.9rem,3.6vw,2.5rem)]">{p.fullName}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3"><Rating value={p.averageRating} count={p.reviewCount} />{p.studentVerified && <Badge tone="success"><BadgeCheck size={13} />Verified student</Badge>}{p.blockedByMe && <Badge tone="danger">Blocked by you</Badge>}</div>
            {p.bio && <p className="mt-4 max-w-xl leading-relaxed">{p.bio}</p>}
          </div>
          {user?.student && user.id !== p.id && <div className="flex gap-2">
            {p.blockedByMe ? <Button variant="outline" size="sm" loading={unblock.isPending} onClick={() => unblock.mutate(p.id)}>Unblock</Button> : <Button variant="ghost" size="sm" icon={<Ban size={15} />} onClick={() => setDialog('block')}>Block</Button>}
            <Button variant="ghost" size="sm" icon={<Flag size={15} />} onClick={() => setDialog('report')}>Report</Button></div>}
        </div>
        <dl className="mt-7 grid grid-cols-2 gap-5 border-t border-border pt-6 text-sm sm:grid-cols-4">
          {[['Completed lendings', p.completedLendings], ['Completed borrowings', p.completedBorrowings], ['Studies', [p.department, p.academicYear].filter(Boolean).join(', ') || 'Admin account'], ['Member since', formatInstantDate(p.createdAt)]].map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-1 font-semibold text-xl">{v}</dd></div>)}
        </dl>
        {p.communities.length > 1 && <p className="mt-5 text-sm text-muted">Also in {p.communities.filter((c) => c.id !== p.primaryArea?.id).map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link to={`/communities/${c.id}`} className="text-text underline decoration-border underline-offset-4 hover:text-accent">{c.name}</Link></span>)}</p>}
      </Card>
      {items.data && items.data.length > 0 && <section className="mb-10"><h2 className="mb-5 text-2xl">On their shelf</h2><ItemGrid items={items.data} /></section>}
      <Card><CardTitle>Reviews</CardTitle><ReviewList userId={p.id} /></Card>
      {dialog === 'block' && <ConfirmDialog title={`Block ${p.fullName}?`} confirmLabel="Block" danger loading={block.isPending} onClose={close} onConfirm={() => block.mutate(p.id)}><p>You won’t see each other’s listings, and neither of you can send requests. Unanswered requests between you are cancelled.</p></ConfirmDialog>}
      {dialog === 'report' && <ReportDialog targetType="USER" targetId={p.id} label={p.fullName} onClose={close} />}
    </>
  );
}
