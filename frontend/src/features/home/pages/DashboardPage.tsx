import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { useBorrowings } from '@/features/borrowing/hooks/useBorrowing';
import { BorrowingRow } from '@/features/borrowing/components/BorrowingRow';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { MoneyTiles } from '@/features/payments/components/MoneyTiles';
import { useItemSearch } from '@/features/search/hooks/useItemSearch';
import { ButtonLink } from '@/shared/components/Button';
import { SceneBanner } from '@/shared/components/Layout';
import { EmptyState, LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { BorrowingStatus, BorrowingSummary } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';

const Section = ({ title, to, link, children }: { title: string; to: string; link: string; children: ReactNode }) => (
  <section><div className="mb-4 flex items-center justify-between gap-4"><h2 className="text-2xl">{title}</h2><Link to={to} className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline">{link}<ArrowRight size={15} /></Link></div>{children}</section>
);
/** Loans where this person has the next move come first. */
const ownerTurn: BorrowingStatus[] = ['PENDING', 'RETURN_REQUESTED'];
const urgent = (b: BorrowingSummary, side: 'incoming' | 'outgoing') => (side === 'incoming' ? ownerTurn.includes(b.status) || (b.status === 'APPROVED' && !!b.payment) : b.overdue || b.status === 'APPROVED');
const sorted = (rows: BorrowingSummary[], side: 'incoming' | 'outgoing') => [...rows].sort((a, b) => Number(urgent(b, side)) - Number(urgent(a, side))).slice(0, 4);

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const user = useCurrentUser();
  const incoming = useBorrowings('incoming', 'ACTIVE');
  const outgoing = useBorrowings('outgoing', 'ACTIVE');
  const nearby = useItemSearch({ size: 9, available: true });
  const waiting = incoming.data?.content.filter((b) => b.status === 'PENDING').length ?? 0;
  const overdue = outgoing.data?.content.filter((b) => b.overdue).length ?? 0;
  const unpaid = outgoing.data?.content.filter((b) => b.status === 'APPROVED' && !b.payment).length ?? 0;
  const pending = !user.primaryArea && user.memberships.some((m) => m.status === 'PENDING');
  const summary = new Intl.ListFormat('en-GB').format([overdue && `${plural(overdue, 'item')} to return now`, unpaid && `${plural(unpaid, 'loan')} to pay for`, waiting && `${plural(waiting, 'request')} to answer`].filter((s) => typeof s === 'string'));
  return (
    <div className="space-y-12">
      <div className="space-y-5">
      <SceneBanner className="mb-5!" title={`Hello, ${user.fullName.split(' ')[0]}`} description={pending ? 'A moderator is reviewing your community membership. You can already look around.' : summary ? `You have ${summary}.` : 'Nothing needs your attention right now.'}>
        <div className="mt-7 flex flex-wrap gap-3"><ButtonLink to="/browse">Find something to borrow</ButtonLink>{waiting > 0 && <ButtonLink to="/borrowings?side=lending" variant="glass">Answer requests</ButtonLink>}</div>
      </SceneBanner>
      <MoneyTiles />
      </div>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
        <Section title="Lending" to="/borrowings?side=lending" link="See all"><QueryView query={incoming}>{(d) => d.content.length ? <ul className="space-y-3">{sorted(d.content, 'incoming').map((b) => <BorrowingRow key={b.id} borrowing={b} side="incoming" />)}</ul> : <EmptyState title="No open requests" action={<ButtonLink to="/items/new" variant="outline">List an item</ButtonLink>}>Requests for your items appear here.</EmptyState>}</QueryView></Section>
        <Section title="Borrowing" to="/borrowings" link="See all"><QueryView query={outgoing}>{(d) => d.content.length ? <ul className="space-y-3">{sorted(d.content, 'outgoing').map((b) => <BorrowingRow key={b.id} borrowing={b} side="outgoing" />)}</ul> : <EmptyState title="Nothing borrowed" action={<ButtonLink to="/browse" variant="outline">Browse items</ButtonLink>}>Items you ask for appear here.</EmptyState>}</QueryView></Section>
      </div>
      <Section title="Available near you" to="/browse" link="Browse all"><QueryView query={nearby} loading={<LoadingBlock rows={1} className="h-80" />}>{(d) => d.content.length ? <ItemGrid items={d.content.filter((i) => i.owner.id !== user.id).slice(0, 3)} /> : <EmptyState title="Nothing shared nearby yet">List something, and you’re the first to earn here.</EmptyState>}</QueryView></Section>
    </div>
  );
}
