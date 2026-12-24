import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Logo } from '@/shared/components/Brand';
import { ButtonLink } from '@/shared/components/Button';
import { Scene } from '@/shared/components/Scene';
import { cn } from '@/shared/utils/cn';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { to: '/browse', label: 'Browse items' },
  { to: '/communities', label: 'Communities' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/safety', label: 'Safety' },
];

export function SiteHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const overHero = pathname === '/' && !scrolled && !open;
  const quiet = cn('inline-flex h-10 items-center rounded-xl px-4 text-[15px] font-semibold transition', overHero ? 'text-on-panel hover:bg-on-panel/10' : 'hover:bg-surface-2');
  return (
    <header className={cn('fixed inset-x-0 top-0 z-40 transition-colors duration-300', overHero ? 'text-on-panel' : 'border-b border-border bg-header backdrop-blur-md')}>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="ShareShelf home" className="flex"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('relative py-2 text-[15px] font-medium transition after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full', isActive ? 'after:bg-gold' : overHero ? 'text-on-panel/80 hover:text-on-panel' : 'text-muted hover:text-text')}>{l.label}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle onPanel={overHero} />
          {user ? <ButtonLink to="/dashboard" size="sm" className="h-10 text-sm">Dashboard</ButtonLink> : (
            <>
              <Link to="/login" className={cn(quiet, 'max-sm:hidden')}>Log in</Link>
              <ButtonLink to="/register" size="sm" className="h-10 text-sm">Sign up</ButtonLink>
            </>
          )}
          <button type="button" className="grid size-10 place-items-center rounded-full lg:hidden" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-border bg-bg px-5 py-4 lg:hidden">
          {[...links, ...(user ? [] : [{ to: '/login', label: 'Log in' }])].map((l) => <NavLink key={l.to} to={l.to} className="block py-3 font-semibold text-xl">{l.label}</NavLink>)}
        </nav>
      )}
    </header>
  );
}

function SiteFooter() {
  const column = (title: string, items: { to: string; label: string }[]) => (
    <div>
      <p className="font-medium">{title}</p>
      <ul className="mt-4 space-y-3 text-sm text-on-panel/75">{items.map((i) => <li key={i.label}><Link to={i.to} className="hover:text-accent">{i.label}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="mt-16 bg-ground pb-8 text-on-panel">
      <div className="relative h-64 overflow-hidden sm:h-80"><Scene variant="footer" /></div>
      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-on-panel/75">Earn from the things you own, and borrow what you’d rather not buy, with people who live near you.</p>
          </div>
          {column('Explore', [{ to: '/browse', label: 'Browse items' }, { to: '/communities', label: 'Communities' }, { to: '/items/new', label: 'List an item' }])}
          {column('Learn', [{ to: '/how-it-works', label: 'How it works' }, { to: '/safety', label: 'Safety and privacy' }, { to: '/register', label: 'Create an account' }])}
        </div>
        <p className="mt-12 border-t border-on-panel/15 pt-6 text-[13px] text-on-panel/75">© {new Date().getFullYear()} ShareShelf</p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-navy">Skip to content</a>
      <SiteHeader />
      <main id="main" className={cn('min-h-[70vh]', pathname !== '/' && 'pt-18')}>{children ?? <Outlet />}</main>
      <SiteFooter />
    </>
  );
}
