import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Logo } from '@/shared/components/Brand';
import { ButtonLink } from '@/shared/components/Button';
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
  const quiet = cn('inline-flex h-9 items-center rounded-full border px-4 text-sm font-semibold transition hover:border-gold', overHero ? 'border-white/20 text-white/90' : 'border-border');
  return (
    <header className={cn('fixed inset-x-0 top-0 z-40 transition-colors duration-300', overHero ? 'text-white' : 'border-b border-border bg-header backdrop-blur-md')}>
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="ShareShelf home" className="flex"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('text-[15px] font-medium transition hover:text-gold', isActive && 'text-accent')}>{l.label}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle onDark={overHero} />
          {user ? <ButtonLink to="/dashboard" size="sm">Dashboard</ButtonLink> : (
            <>
              <Link to="/login" className={cn(quiet, 'max-sm:hidden')}>Log in</Link>
              <ButtonLink to="/register" size="sm">Join free</ButtonLink>
            </>
          )}
          <button type="button" className="grid size-10 place-items-center rounded-full lg:hidden" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-border bg-bg px-5 py-4 lg:hidden">
          {[...links, ...(user ? [] : [{ to: '/login', label: 'Log in' }])].map((l) => <NavLink key={l.to} to={l.to} className="block py-3 font-serif text-xl">{l.label}</NavLink>)}
        </nav>
      )}
    </header>
  );
}

function SiteFooter() {
  const column = (title: string, items: { to: string; label: string }[]) => (
    <div>
      <p className="font-medium">{title}</p>
      <ul className="mt-4 space-y-3 text-sm text-muted">{items.map((i) => <li key={i.label}><Link to={i.to} className="hover:text-accent">{i.label}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="relative border-t border-border pt-14 pb-8">
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">Borrow what you need and lend what you don’t, with people who live near you. Always free.</p>
          </div>
          {column('Explore', [{ to: '/browse', label: 'Browse items' }, { to: '/communities', label: 'Communities' }, { to: '/items/new', label: 'List an item' }])}
          {column('Learn', [{ to: '/how-it-works', label: 'How it works' }, { to: '/safety', label: 'Safety and privacy' }, { to: '/register', label: 'Create an account' }])}
        </div>
        <p className="mt-12 border-t border-border pt-6 text-[13px] text-muted">© {new Date().getFullYear()} ShareShelf</p>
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
      <main id="main" className={cn('min-h-[70vh]', pathname !== '/' && 'pt-17')}>{children ?? <Outlet />}</main>
      <SiteFooter />
    </>
  );
}
