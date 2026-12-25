import { Flag, MapPin, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ClosedDates } from '@/features/availability/components/ClosedDates';
import { ListingModeration } from '@/features/moderation/components/ListingModeration';
import { RequestForm } from '@/features/borrowing/components/RequestForm';
import { ReportDialog } from '@/features/reports/components/ReportDialog';
import { Avatar } from '@/shared/components/Avatar';
import { Badge, ListingBadge } from '@/shared/components/Badge';
import { Button, ButtonLink } from '@/shared/components/Button';
import { VerifiedOnly } from '@/features/student/components/VerificationSteps';
import { ItemPicture } from '@/shared/components/ItemArt';
import { Card } from '@/shared/components/Layout';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { Rating } from '@/shared/components/Stars';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { conditionLabels, visibilityLabels } from '@/shared/lib/labels';
import type { ItemDetail } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';
import { SaveButton } from '../components/ItemCard';
import { PricePanel } from '../components/PricePanel';
import { formatMoney } from '@/shared/lib/money';
import { useItem } from '../hooks/useItems';

export default function ItemPage() {
  const { id = '' } = useParams();
  return <QueryView query={useItem(id)} loading={<LoadingBlock rows={2} className="h-72" />}>{(item) => <ItemView key={item.id} item={item} />}</QueryView>;
}

function Gallery({ item }: { item: ItemDetail }) {
  const [index, setIndex] = useState(0);
  const current = item.images[index] ?? item.images[0];
  return (
    <div>
      <ItemPicture url={current?.url ?? null} slug={item.category.slug} alt={item.title} className="aspect-4/3 w-full rounded-3xl border border-border" />
      {item.images.length > 1 && <div className="mt-3 flex flex-wrap gap-3">{item.images.map((image, i) => (
        <button key={image.id} type="button" aria-label={`Show photo ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)}><img src={image.url} alt="" className={cn('size-20 rounded-xl border-2 object-cover', i === index ? 'border-brand' : 'border-transparent')} /></button>
      ))}</div>}
    </div>
  );
}
function ItemView({ item }: { item: ItemDetail }) {
  useDocumentTitle(item.title);
  const { user } = useAuth();
  const [reporting, setReporting] = useState(false);
  const mine = user?.id === item.owner.id;
  const moderates = !!user && !mine && (user.role === 'ADMIN' || (user.role === 'MODERATOR' && user.moderatedAreas.some((a) => a.id === item.area.id)));
  const facts: [string, string][] = [['Condition', conditionLabels[item.condition]], ['Longest loan', plural(item.maxBorrowDays, 'day')], ['Category', item.category.name], ['Shared with', item.visibleAreas.length ? item.visibleAreas.map((a) => a.name).join(', ') : visibilityLabels[item.visibility]]];
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
      <div className="min-w-0">
        <Gallery item={item} />
        <div className="mt-8 flex items-start justify-between gap-4">
          <h1 className="text-[clamp(1.9rem,3.6vw,2.6rem)]">{item.title}</h1>
          <SaveButton item={item} className="shrink-0" />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Link to={`/communities/${item.area.id}`} className="flex items-center gap-1.5 hover:text-accent"><MapPin size={15} className="text-accent" />{item.area.name}</Link>
          {item.status !== 'AVAILABLE' ? <ListingBadge status={item.status} /> : item.availableToday ? <Badge tone="success">Available today</Badge> : <Badge>Out right now</Badge>}
        </div>
        <p className="mt-4 text-2xl font-bold lg:hidden">{formatMoney(item.pricePerDay)}<span className="text-base font-normal text-muted"> a day</span></p>
        <p className="mt-6 text-[17px] leading-relaxed whitespace-pre-line">{item.description}</p>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-6 text-[15px] sm:grid-cols-4">{facts.map(([k, v]) => <div key={k}><dt className="text-[13px] text-muted">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}</dl>
        {item.instructions && <section className="mt-8"><h2 className="text-2xl">Before you borrow</h2><p className="mt-3 leading-relaxed whitespace-pre-line text-muted">{item.instructions}</p></section>}
        <Link to={`/users/${item.owner.id}`} className="mt-8 flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 transition hover:border-brand/60">
          <Avatar name={item.owner.fullName} url={item.owner.avatarUrl} />
          <span><span className="block font-medium">{item.owner.fullName}{mine && ' (you)'}</span><Rating value={item.ownerRating} /></span>
        </Link>
        {user?.student && !mine && <Button variant="ghost" size="sm" className="mt-4" icon={<Flag size={15} />} onClick={() => setReporting(true)}>Report this listing</Button>}
      </div>
      <div className="space-y-5 lg:sticky lg:top-24">
        {item.removalReason && <div role="status" className="rounded-2xl border border-danger/30 bg-danger/5 p-5 text-sm"><p className="font-semibold text-danger">This listing was taken down</p><p className="mt-1.5">{item.removalReason}</p>{mine && <p className="mt-1.5 text-muted">Nobody else can see it. List the item again if you can fix the problem.</p>}</div>}
        {moderates && <Card className="flex flex-wrap items-center justify-between gap-3"><span><span className="block font-semibold">You look after this listing</span><span className="block text-sm text-muted">Take it down if it breaks the rules.</span></span><ListingModeration id={item.id} title={item.title} status={item.status} /></Card>}
        {mine ? <div className="space-y-5"><Card><PricePanel item={item} /><p className="-mt-1 text-sm text-muted">Requests already sent keep the price they were sent with.</p></Card>{item.status !== 'REMOVED' && <><ButtonLink to={`/items/${item.id}/edit`} variant="outline" className="w-full"><Pencil size={16} />Edit listing</ButtonLink><ClosedDates itemId={item.id} /></>}</div> : (
          <Card>
            <PricePanel item={item} />
            {item.status !== 'AVAILABLE' ? <p className="text-muted">The owner isn’t lending this right now. Save it and we’ll tell you when it’s back.</p>
              : user && !user.student ? <p className="text-sm text-muted">Admin accounts can look around but can’t borrow.</p>
              : user ? <VerifiedOnly user={user} action="send a request"><RequestForm item={item} /></VerifiedOnly>
              : <div className="space-y-5"><p className="text-[15px] text-muted">Log in to see open dates and send a request.</p><ButtonLink to="/login" state={{ from: `/items/${item.id}` }} className="w-full">Log in to borrow</ButtonLink></div>}
          </Card>
        )}
      </div>
      {reporting && <ReportDialog targetType="ITEM" targetId={item.id} label="this listing" onClose={() => setReporting(false)} />}
    </div>
  );
}
