import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { useBorrowings } from '@/features/borrowing/hooks/useBorrowing';
import { BorrowingRow } from '@/features/borrowing/components/BorrowingRow';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { useItemSearch } from '@/features/search/hooks/useItemSearch';
import { ButtonLink } from '@/shared/components/Button';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { BorrowingStatus, BorrowingSummary } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';

const Section = ({ title, to, link, children }: { title: string; to: string; link: string; children: ReactNode }) => (
  <section><div className="mb-4 flex items-center justify-between gap-4"><h2 className="text-2xl">{title}</h2><Link to={to} className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline">{link}<ArrowRight size={15} /></Link></div>{children}</section>
);
/** Loans where this person has the next move come first. */
const ownerTurn: BorrowingStatus[] = ['PENDING', 'RETURN_REQUESTED', 'APPROVED'];
const urgent = (b: BorrowingSummary, side: 'incoming' | 'outgoing') => (side === 'incoming' ? ownerTurn.includes(b.status) : b.overdue || b.status === 'APPROVED');
const sorted = (rows: BorrowingSummary[], side: 'incoming' | 'outgoing') => [...rows].sort((a, b) => Number(urgent(b, side)) - Number(urgent(a, side))).slice(0, 4);

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const user = useCurrentUser();
  const incoming = useBorrowings('incoming', 'ACTIVE');
  const outgoing = useBorrowings('outgoing', 'ACTIVE');
  const nearby = useItemSearch({ size: 9, available: true });
  const waiting = incoming.data?.content.filter((b) => b.status === 'PENDING').length ?? 0;
  const overdue = outgoing.data?.content.filter((b) => b.overdue).length ?? 0;
  const pending = !user.primaryArea && user.memberships.some((m) => m.status === 'PENDING');
  const summary = [overdue && `${plural(overdue, 'item')} to return now`, waiting && `${plural(waiting, 'request')} to answer`].filter(Boolean).join(' and ');
  return (
    <div className="space-y-12">
      <header className="relative overflow-hidden rounded-3xl bg-[radial-gradient(60%_140%_at_92%_120%,#5b2c0c_0%,#1a2145_50%,#0a1024_100%)] px-7 py-10 text-white sm:px-10">
        <h1 className="text-[clamp(2rem,4vw,2.9rem)]">Hello, <em className="text-gold">{user.fullName.split(' ')[0]}</em></h1>
        <p className="mt-3 max-w-lg text-white/75">{pending ? 'A moderator is reviewing your community membership. You can already look around.' : summary ? `You have ${summary}.` : 'Nothing needs your attention right now.'}</p>
        <div className="mt-7 flex flex-wrap gap-3"><ButtonLink to="/browse">Find something to borrow</ButtonLink>{waiting > 0 && <ButtonLink to="/borrowings?side=lending" variant="glass">Answer requests</ButtonLink>}</div>
      </header>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
        <Section title="Lending" to="/borrowings?side=lending" link="See all"><QueryView query={incoming}>{(d) => d.content.length ? <ul className="space-y-3">{sorted(d.content, 'incoming').map((b) => <BorrowingRow key={b.id} borrowing={b} side="incoming" />)}</ul> : <EmptyState title="No open requests" action={<ButtonLink to="/items/new" variant="outline">List an item</ButtonLink>}>Requests for your items appear here.</EmptyState>}</QueryView></Section>
        <Section title="Borrowing" to="/borrowings" link="See all"><QueryView query={outgoing}>{(d) => d.content.length ? <ul className="space-y-3">{sorted(d.content, 'outgoing').map((b) => <BorrowingRow key={b.id} borrowing={b} side="outgoing" />)}</ul> : <EmptyState title="Nothing borrowed" action={<ButtonLink to="/browse" variant="outline">Browse items</ButtonLink>}>Items you ask for appear here.</EmptyState>}</QueryView></Section>
      </div>
      <Section title="Available near you" to="/browse" link="Browse all"><QueryView query={nearby} loading={<LoadingBlock rows={1} className="h-80" />}>{(d) => d.content.length ? <ItemGrid items={d.content.filter((i) => i.owner.id !== user.id).slice(0, 3)} /> : <EmptyState title="Nothing shared nearby yet">Be the first to list something.</EmptyState>}</QueryView></Section>
    </div>
  );
}
