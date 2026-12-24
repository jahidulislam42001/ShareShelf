import { ArrowRight, ArrowUpRight, Check, HandCoins, MapPin, PiggyBank, ShieldCheck, Sparkles, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCategories } from '@/features/items/hooks/useItems';
import { useItemSearch } from '@/features/search/hooks/useItemSearch';
import { ButtonLink } from '@/shared/components/Button';
import { ItemPicture, Thing, thingFor } from '@/shared/components/ItemArt';
import { Container, PillBadge, SectionHead } from '@/shared/components/Layout';
import { Scene } from '@/shared/components/Scene';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useReveal } from '@/shared/hooks/useReveal';
import { formatMoney } from '@/shared/lib/money';
import { university } from '@/shared/config/university';
import type { ItemSummary } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import { EarningsEstimator } from '../components/EarningsEstimator';
import { PrivacySection } from '../components/PrivacySection';
import { StepCards } from '../components/StepCards';

const sides: { title: string; icon: ReactNode; points: string[]; example: string; note: string; tone: string }[] = [
  { title: 'You own it: earn from it', icon: <HandCoins size={22} />, tone: 'border-brand/50 bg-brand/10', points: ['Set your own price per day.', 'See the borrower’s verified student ID once you approve.', 'Paid to your balance after each return.'], example: `${formatMoney(600)} × 3 days = ${formatMoney(1800)}`, note: 'Lending a camera for one weekend trip' },
  { title: 'You need it: skip buying it', icon: <PiggyBank size={22} />, tone: 'border-info/30 bg-info/8', points: ['Pay only for the days you use it.', 'Your money is held until the item is back.', 'Collect it on campus, between classes.'], example: `${formatMoney(250)} instead of ${formatMoney(9500)}`, note: 'Borrowing a drill for a day instead of buying one' },
];

function LeadItem({ item }: { item: ItemSummary }) {
  return (
    <article className="group lift relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <ItemPicture url={item.coverImageUrl} slug={item.category.slug} alt={item.title} className="aspect-16/9 w-full border-b border-border" />
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="text-[13px] font-medium text-muted">{item.category.name}</p>
        <h3 className="mt-2 text-2xl font-bold"><Link to={`/items/${item.id}`} className="after:absolute after:inset-0 group-hover:text-accent">{item.title}</Link></h3>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="text-accent" />{item.area.name}, lent by {item.owner.fullName}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6"><p className="text-xl font-bold">{formatMoney(item.pricePerDay)}<span className="text-sm font-normal text-muted"> a day</span></p><span className="rounded-xl border border-border px-4 py-2 text-sm font-semibold">View item</span></div>
      </div>
    </article>
  );
}
const ItemLine = ({ item }: { item: ItemSummary }) => (
  <article className="group lift relative flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
    <ItemPicture url={item.coverImageUrl} slug={item.category.slug} alt={item.title} className="size-20 shrink-0 rounded-xl" />
    <div className="min-w-0 flex-1">
      <h3 className="text-[17px] leading-snug"><Link to={`/items/${item.id}`} className="after:absolute after:inset-0 group-hover:text-accent">{item.title}</Link></h3>
      <p className="mt-1 text-[13px] text-muted">{item.area.name}, up to {plural(item.maxBorrowDays, 'day')}</p>
    </div>
    <p className="shrink-0 text-right font-bold">{formatMoney(item.pricePerDay)}<span className="block text-xs font-normal text-muted">a day</span></p>
  </article>
);

export default function HomePage() {
  useDocumentTitle('ShareShelf');
  const root = useReveal<HTMLDivElement>();
  const { user } = useAuth();
  const latest = useItemSearch({ sort: 'NEWEST', size: 5 });
  const categories = useCategories();
  const section = 'py-12 sm:py-16';
  return (
    <div ref={root}>
      <section className="relative isolate flex min-h-[52rem] flex-col overflow-hidden pt-40 pb-[23rem] sm:min-h-[max(46rem,100svh)] sm:justify-end sm:pb-24">
        <Scene className="-z-10" />
        <Container>
          <PillBadge onPanel icon={<Sparkles size={14} />}>For verified {university.shortName} students</PillBadge>
          <h1 className="mt-6 text-[clamp(2.3rem,5.2vw,4.5rem)] leading-[1.02]">
            <span className="hero-line"><span>Lend it and earn.</span></span>
            <span className="hero-line"><span className="text-brand">Borrow it and save.</span></span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">Your camera, calculator or guitar can earn while you’re in class. Another student gets it for a few days, at a fraction of the shop price.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/browse" size="lg">Browse items<ArrowRight size={18} /></ButtonLink>
            <ButtonLink to={user ? '/items/new' : '/register'} size="lg" variant="glass">{user ? 'List an item' : 'Start earning'}</ButtonLink>
          </div>
        </Container>
      </section>

      <section className="pt-20 pb-12 sm:pt-24 sm:pb-16"><Container>
        <SectionHead title="A good deal on both sides" text="One item, two people better off. Owners earn from things that sit unused, and borrowers keep their savings." />
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          {sides.map((s) => (
            <div key={s.title} className={`reveal flex flex-col rounded-2xl border p-7 sm:p-10 ${s.tone}`}>
              <span className="grid size-12 place-items-center rounded-xl bg-surface text-accent">{s.icon}</span>
              <h3 className="mt-6 text-[26px] leading-tight font-bold">{s.title}</h3>
              <ul className="mt-5 mb-8 space-y-3.5 text-[15px] text-muted">{s.points.map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-accent" />{t}</li>)}</ul>
              <div className="mt-auto border-t border-border pt-5"><p className="text-xl font-bold">{s.example}</p><p className="mt-1 text-sm text-muted">{s.note}</p></div>
            </div>
          ))}
        </div>
      </Container></section>

      <section className={section}><Container>
        <SectionHead title="Ready to borrow on campus" text="New on the shelf this week, with the daily price set by each owner." />
        <QueryView query={latest} loading={<LoadingBlock rows={1} className="h-96" />}>{({ content: [lead, ...rest] }) => lead && (
          <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]"><LeadItem item={lead} /><div className="grid content-between gap-4">{rest.map((i) => <ItemLine key={i.id} item={i} />)}</div></div>
        )}</QueryView>
        <p className="mt-10 text-center"><ButtonLink to="/browse" variant="outline">Browse all items<ArrowRight size={17} /></ButtonLink></p>
      </Container></section>

      <section className={section}><Container>
        <SectionHead title="Explore by category" text="From exam calculators to camping tents. If you use it twice a year, someone on campus probably lends it." />
        <QueryView query={categories} loading={<LoadingBlock rows={2} className="h-44" />}>{(rows) => (
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">{rows.slice(0, 8).map((c) => (
            <li key={c.id}><Link to={`/browse?category=${c.id}`} className="group lift flex h-full flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <span className="grid size-14 place-items-center rounded-xl bg-surface-2"><svg viewBox="0 0 100 100" className="size-10" aria-hidden><Thing name={thingFor(c.slug)} /></svg></span>
              <span className="mt-5 leading-snug font-semibold">{c.name}</span>
              <span className="mt-auto flex items-center justify-between pt-5 text-[13px] font-medium text-accent">{c.itemCount ? plural(c.itemCount, 'item') : 'Be the first to list'}<ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </Link></li>
          ))}</ul>
        )}</QueryView>
      </Container></section>

      <section className={section}><Container>
        <SectionHead title="How it works" text="One account does both. Lend today and borrow tomorrow." />
        <StepCards />
      </Container></section>

      <section className={section}><Container><EarningsEstimator /></Container></section>

      <PrivacySection />

      <section className={section}><Container>
        <div className="reveal relative isolate overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-[0_30px_70px_-20px_rgba(28,25,23,0.22)] sm:py-24">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(32rem_20rem_at_95%_0%,rgba(245,74,0,0.22),transparent_70%),radial-gradient(34rem_20rem_at_5%_100%,rgba(255,184,106,0.2),transparent_70%)]" />
          <h2 className="mx-auto max-w-2xl text-[clamp(2rem,4vw,3rem)]">What’s sitting unused on your shelf?</h2>
          <p className="mx-auto mt-5 max-w-lg text-[17px] leading-relaxed text-muted">List one thing, set a price per day, and choose who can see it. For {university.shortName} students, 18 and over.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3"><ButtonLink to="/items/new" size="lg">List your first item</ButtonLink><ButtonLink to="/communities" size="lg" variant="ghost">Find your department<ArrowRight size={17} /></ButtonLink></div>
          <p className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted"><span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-accent" />Student IDs checked</span><span className="flex items-center gap-1.5"><Star size={15} className="text-accent" />Reviews after every return</span><span className="flex items-center gap-1.5"><MapPin size={15} className="text-accent" />Address never shown</span></p>
        </div>
      </Container></section>
    </div>
  );
}
