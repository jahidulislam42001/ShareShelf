import { ArrowRight, ArrowUpRight, Ban, BookOpenCheck, CalendarCheck, CalendarDays, Check, ClipboardCheck, Clock3, HeartHandshake, MapPin, MapPinned, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ItemGrid } from '@/features/items/components/ItemCard';
import { useItemSearch } from '@/features/search/hooks/useItemSearch';
import { Eyebrow } from '@/shared/components/Brand';
import { ButtonLink } from '@/shared/components/Button';
import { Container } from '@/shared/components/Layout';
import { LoadingBlock, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useReveal } from '@/shared/hooks/useReveal';
import { HowItWorks } from '../components/HowItWorks';
import { PrivacySection } from '../components/PrivacySection';
import { ShelfBuilding } from '../components/ShelfBuilding';

const strip = ['Free to borrow', 'Free to lend', 'Neighbours first', 'Public handovers', 'Condition reports', 'Reviews after every return'];
const features = [
  { icon: <MapPinned size={20} />, title: 'Your area comes first', text: 'Results start in your neighbourhood and widen only when you ask. Nothing is shipped, so everything is within reach.', to: '/browse' },
  { icon: <CalendarDays size={20} />, title: 'Clear calendars', text: 'See which days an item is free before you ask. Once a request is approved, those days are held for you.', to: '/browse' },
  { icon: <HeartHandshake size={20} />, title: 'Communities you know', text: 'Join your block, your campus area or the next neighbourhood over. Some communities approve new members.', to: '/communities' },
  { icon: <ClipboardCheck size={20} />, title: 'Condition on record', text: 'Note scratches and add photos before a handover and at the return. Earlier reports can’t be overwritten.', to: '/how-it-works' },
  { icon: <Star size={20} />, title: 'Earned reputation', text: 'Only people who completed a borrowing together can review each other, once each.', to: '/safety' },
  { icon: <ShieldCheck size={20} />, title: 'Local moderators', text: 'Reports and disputes go to someone responsible for your area, and to an administrator when needed.', to: '/safety' },
];
const included = ['List as many items as you like', 'Borrow from every community you belong to', 'Calendars, handover plans and condition reports', 'Help from moderators when something goes wrong'];
const excluded = ['Rental fees or deposits', 'Buying and selling', 'Commission of any kind', 'Asking for your home address'];

export default function HomePage() {
  useDocumentTitle('ShareShelf');
  const root = useReveal<HTMLDivElement>();
  const { user } = useAuth();
  const latest = useItemSearch({ sort: 'NEWEST', size: 3 });
  return (
    <div ref={root}>
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_78%_100%,#5b2c0c_0%,#1b2349_45%,#0a1024_100%)]" />
        <ShelfBuilding className="absolute right-0 bottom-0 -z-10 h-full w-full max-w-190 opacity-35 lg:w-[54%] lg:opacity-100" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/70 to-transparent lg:via-navy/40" />
        <Container className="py-28">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(3rem,6.6vw,5.25rem)] leading-[1.02]">Borrow it from <em className="text-gold">next door.</em></h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75">The drill, the camera, the calculator you need for one exam. Someone in your neighbourhood owns it already, and they’re happy to lend it for free.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink to={user ? '/browse' : '/register'} size="lg">{user ? 'Browse nearby items' : 'Join your neighbourhood'}<ArrowRight size={18} /></ButtonLink>
              <ButtonLink to={user ? '/items/new' : '/browse'} size="lg" variant="glass">{user ? 'List an item' : 'See what’s shared'}</ButtonLink>
            </div>
            <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2"><Ban size={16} className="text-gold" />No fees or deposits</li>
              <li className="flex items-center gap-2"><MapPin size={16} className="text-gold" />Address never shown</li>
              <li className="flex items-center gap-2"><BookOpenCheck size={16} className="text-gold" />Reviewed by neighbours</li>
            </ul>
          </div>
        </Container>
      </section>

      <div className="overflow-hidden border-b border-border bg-surface-2/50 py-7" aria-hidden>
        <div className="marquee flex w-max">{[0, 1].map((half) => <div key={half} className="flex">{[...strip, ...strip].map((t, i) => <span key={i} className="eyebrow flex items-center text-muted"><span className="px-8">{t}</span><span className="text-gold">•</span></span>)}</div>)}</div>
      </div>

      <section className="py-24 sm:py-32"><Container>
        <div className="reveal grid items-end gap-6 lg:grid-cols-[3fr_2fr]">
          <h2 className="text-[clamp(2.2rem,4vw,3.2rem)]">One shelf, shared by the whole neighbourhood.</h2>
          <p className="text-[17px] leading-relaxed text-muted lg:text-right">Most of what we own sits unused most of the time. ShareShelf makes lending it simple, clear and safe.</p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="reveal"><Link to={f.to} className="group lift flex h-full flex-col rounded-2xl border border-border bg-surface p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-surface-2">{f.icon}</span>
              <h3 className="mt-6 text-[22px]">{f.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{f.text}</p>
              <span className="mt-auto flex items-center justify-between pt-7 text-[13px] text-muted"><span className="w-full border-t border-border pt-4">Learn more</span><ArrowUpRight size={16} className="mt-4 shrink-0 transition group-hover:text-accent" /></span>
            </Link></div>
          ))}
        </div>
      </Container></section>

      <section className="bg-surface-2/50 py-24 sm:py-32"><Container>
        <h2 className="reveal mx-auto mb-20 max-w-2xl text-center text-[clamp(2.2rem,4vw,3.2rem)]">From “does anyone have a ladder?” to borrowed.</h2>
        <HowItWorks />
      </Container></section>

      <section className="py-24 sm:py-32"><Container>
        <div className="reveal mb-12 flex flex-wrap items-end justify-between gap-5">
          <h2 className="text-[clamp(2.2rem,4vw,3.2rem)]">Fresh on the shelf</h2>
          <Link to="/browse?sort=NEWEST" className="flex items-center gap-2 text-[15px] font-medium text-accent transition-all hover:gap-3">Browse all items<ArrowRight size={16} /></Link>
        </div>
        <QueryView query={latest} loading={<LoadingBlock rows={1} className="h-80" />}>{(page) => <ItemGrid items={page.content} />}</QueryView>
      </Container></section>

      <PrivacySection />

      <section className="bg-surface-2/50 py-24 sm:py-32"><Container>
        <h2 className="reveal mx-auto max-w-2xl text-center text-[clamp(2.2rem,4vw,3.2rem)]">Free for everyone, <em className="text-accent">and staying that way.</em></h2>
        <div className="reveal mx-auto mt-14 grid max-w-4xl gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-gold/40 bg-navy p-8 text-white shadow-[0_30px_70px_-25px_rgba(245,158,11,0.45)]">
            <h3 className="text-2xl">What you get</h3>
            <ul className="mt-6 space-y-3.5 text-[15px]">{included.map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" />{t}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-8">
            <h3 className="text-2xl">What you’ll never see here</h3>
            <ul className="mt-6 space-y-3.5 text-[15px] text-muted">{excluded.map((t) => <li key={t} className="flex gap-3"><Ban size={18} className="mt-0.5 shrink-0" />{t}</li>)}</ul>
          </div>
        </div>
      </Container></section>

      <section className="py-24 sm:py-32"><Container>
        <div className="reveal relative grid items-center gap-10 overflow-hidden rounded-[2.25rem] bg-[radial-gradient(60%_120%_at_85%_110%,#5b2c0c_0%,#1a2145_50%,#0a1024_100%)] px-7 py-16 text-white sm:px-16 lg:grid-cols-[3fr_2fr]">
          <div>
            <Eyebrow className="text-gold">For adults, 18 and over</Eyebrow>
            <h2 className="mt-5 text-[clamp(2.2rem,4vw,3.2rem)]">What’s sitting on <em className="text-gold">your shelf?</em></h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/70">List one thing you rarely use. It takes a few minutes, and you choose who can see it.</p>
          </div>
          <div className="space-y-3">
            <ButtonLink to="/items/new" size="lg" className="w-full">List your first item<ArrowRight size={18} /></ButtonLink>
            <ButtonLink to="/communities" size="lg" variant="glass" className="w-full">Find your community</ButtonLink>
            <p className="flex items-center justify-center gap-4 pt-2 text-[13px] text-white/60"><span className="flex items-center gap-1.5"><Clock3 size={14} />Pause anytime</span><span className="flex items-center gap-1.5"><CalendarCheck size={14} />Your dates, your rules</span></p>
          </div>
        </div>
      </Container></section>
    </div>
  );
}
