import { Bookmark, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToggleSaved } from '@/features/saved/hooks/useSaved';
import { ItemPicture } from '@/shared/components/ItemArt';
import { Rating } from '@/shared/components/Stars';
import { conditionLabels } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import type { ItemSummary } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';

export function SaveButton({ item, className }: { item: ItemSummary; className?: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toggle = useToggleSaved();
  if (user && (user.id === item.owner.id || !user.student)) return null;
  return (
    <button type="button" aria-pressed={item.savedByMe} aria-label={item.savedByMe ? `Remove ${item.title} from saved items` : `Save ${item.title}`} disabled={toggle.isPending}
      onClick={() => (user ? toggle.mutate({ id: item.id, saved: item.savedByMe }) : navigate('/login', { state: { from: `/items/${item.id}` } }))}
      className={cn('grid size-10 place-items-center rounded-full border border-border bg-surface text-text transition hover:border-brand', className)}>
      <Bookmark size={17} className={item.savedByMe ? 'fill-brand text-brand' : undefined} />
    </button>
  );
}

export function ItemCard({ item }: { item: ItemSummary }) {
  return (
    <article className="group lift relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <ItemPicture url={item.coverImageUrl} slug={item.category.slug} alt={item.title} className="aspect-4/3 w-full" />
      <SaveButton item={item} className="absolute top-3 right-3 z-10" />
      {!item.availableToday && <span className="absolute top-4 left-3 rounded-full bg-ink px-3 py-1 text-xs font-medium text-white">Out right now</span>}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg leading-snug transition-colors group-hover:text-accent">
          <Link to={`/items/${item.id}`} className="after:absolute after:inset-0">{item.title}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-accent" />{item.area.name}{item.proximity === 'PRIMARY' ? ', your department' : item.proximity === 'NEARBY' ? ', related' : ''}</p>
        <p className="mt-1 text-sm text-muted">{conditionLabels[item.condition]}, up to {plural(item.maxBorrowDays, 'day')}</p>
        <p className="mt-1 truncate text-sm text-muted">Lent by {item.owner.fullName}</p>
        <div className="mt-auto pt-4"><div className="flex flex-wrap items-center justify-between gap-x-3 border-t border-border pt-3.5 text-[13px]"><p className="text-lg font-bold whitespace-nowrap">{formatMoney(item.pricePerDay)}<span className="text-[13px] font-normal text-muted"> a day</span></p><span className="flex min-w-0 items-center gap-2 text-muted"><Rating value={item.ownerRating} className="shrink-0" /></span></div></div>
      </div>
    </article>
  );
}
export const ItemGrid = ({ items }: { items: ItemSummary[] }) => <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((i) => <ItemCard key={i.id} item={i} />)}</div>;
