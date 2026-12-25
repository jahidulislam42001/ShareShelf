import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Logo } from '@/shared/components/Brand';
import { ButtonLink } from '@/shared/components/Button';
import { Scene } from '@/shared/components/Scene';
import { university } from '@/shared/config/university';
import { homeFor } from '@/shared/lib/homeFor';
import { cn } from '@/shared/utils/cn';
import { ThemeMenu } from './ThemeMenu';

const links = [
  { to: '/browse', label: 'Browse items' },
  { to: '/communities', label: 'Departments and clubs' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/safety', label: 'Safety' },
];

export function SiteHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <p className="flex min-h-9 items-center justify-center gap-4 bg-[#314158] px-5 py-1.5 text-center text-[13px] text-white">
        <span>An independent student platform, not run by {university.shortName}.</span><Link to="/safety" className="shrink-0 underline underline-offset-4 max-sm:hidden">Learn more</Link>
      </p>
      <div className="px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto max-w-6xl rounded-[1.75rem] border border-border bg-header shadow-[0_8px_30px_-12px_rgba(28,25,23,0.18)] backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between gap-4 pr-2.5 pl-4 sm:pl-5">
            <Link to="/" aria-label="ShareShelf home" className="flex"><Logo /></Link>
            <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
              {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('rounded-full px-3.5 py-2 text-sm font-semibold transition', isActive ? 'text-accent' : 'text-muted hover:text-text')}>{l.label}</NavLink>)}
            </nav>
            <div className="flex items-center gap-1.5">
              <ThemeMenu />
              {user ? <ButtonLink to={homeFor(user)} size="sm">Dashboard</ButtonLink> : (
                <>
                  <ButtonLink to="/login" size="sm" variant="ghost" className="max-sm:hidden">Log in</ButtonLink>
                  <ButtonLink to="/register" size="sm">Sign up</ButtonLink>
                </>
              )}
              <button type="button" className="grid size-9 place-items-center rounded-full lg:hidden" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
            </div>
          </div>
          {open && (
            <nav aria-label="Mobile" className="border-t border-border px-5 py-3 lg:hidden">
              {[...links, ...(user ? [] : [{ to: '/login', label: 'Log in' }])].map((l) => <NavLink key={l.to} to={l.to} className="block py-2.5 text-lg font-semibold">{l.label}</NavLink>)}
            </nav>
          )}
        </div>
      </div>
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
    <footer className="mt-16 bg-surface-2 pb-8 dark:bg-surface">
      <div className="relative h-64 overflow-hidden sm:h-80"><Scene variant="footer" /></div>
      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">Earn from the things you own, and borrow what you’d rather not buy, with verified students on your own campus.</p>
          </div>
          {column('Explore', [{ to: '/browse', label: 'Browse items' }, { to: '/communities', label: 'Departments and clubs' }, { to: '/items/new', label: 'List an item' }])}
          {column('Learn', [{ to: '/how-it-works', label: 'How it works' }, { to: '/safety', label: 'Safety and privacy' }, { to: '/register', label: 'Create an account' }, { to: '/login?as=admin', label: 'Admin log in' }])}
        </div>
        <p className="mt-12 border-t border-border pt-6 text-[13px] text-muted">© {new Date().getFullYear()} ShareShelf. {university.disclaimer}</p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-cta focus:px-4 focus:py-2 focus:text-on-brand">Skip to content</a>
      <SiteHeader />
      <main id="main" className={cn('min-h-[70vh]', pathname !== '/' && 'pt-28')}>{children ?? <Outlet />}</main>
      <SiteFooter />
    </>
  );
}
