import { ArrowLeftRight, Bell, Bookmark, Boxes, Flag, FolderTree, Gavel, GraduationCap, History, House, IdCard, LayoutDashboard, LogOut, Menu, Plus, Search, ShieldCheck, Tags, UserRound, Users, Wallet, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStaffQueue } from '@/features/admin/hooks/useAdmin';
import { useAuth, useCurrentUser } from '@/features/auth/hooks/useAuth';
import { VerificationBanner } from '@/features/student/components/VerificationSteps';
import { useUnreadCount } from '@/features/notifications/hooks/useNotifications';
import { Avatar } from '@/shared/components/Avatar';
import { Logo } from '@/shared/components/Brand';
import { ButtonLink } from '@/shared/components/Button';
import { roleLabels } from '@/shared/lib/labels';
import type { CurrentUser, StaffQueue } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { ThemeMenu } from './ThemeMenu';

interface NavItem { to: string; label: string; icon: ReactNode; end?: boolean; /** What waits for a decision there. */ count?: (queue: StaffQueue) => number }
interface NavGroup { title: string; items: NavItem[] }
const s = 18;
const discover: NavGroup = { title: 'Discover', items: [{ to: '/dashboard', label: 'Dashboard', icon: <House size={s} /> }, { to: '/browse', label: 'Browse items', icon: <Search size={s} /> }, { to: '/communities', label: 'Departments and clubs', icon: <GraduationCap size={s} /> }] };
const shelf: NavGroup = { title: 'My shelf', items: [{ to: '/borrowings', label: 'Borrowing and lending', icon: <ArrowLeftRight size={s} /> }, { to: '/my-items', label: 'My items', icon: <Boxes size={s} /> }, { to: '/payments', label: 'Payments', icon: <Wallet size={s} /> }, { to: '/saved', label: 'Saved items', icon: <Bookmark size={s} /> }, { to: '/student-id', label: 'Student ID', icon: <IdCard size={s} /> }, { to: '/my-reports', label: 'My reports', icon: <Flag size={s} /> }] };
const reports: NavItem = { to: '/moderation', label: 'Reports and disputes', icon: <Gavel size={s} />, count: (q) => q.reports + q.disputes + q.memberships };
const moderation: NavGroup = { title: 'Moderation', items: [reports] };
const administration: NavGroup[] = [
  { title: 'Decide', items: [{ to: '/admin', label: 'Admin dashboard', icon: <LayoutDashboard size={s} />, end: true }, { to: '/admin/student-ids', label: 'Student IDs', icon: <IdCard size={s} />, count: (q) => q.studentIds }, { to: '/admin/admins', label: 'Admin accounts', icon: <ShieldCheck size={s} />, count: (q) => q.adminRequests }, reports] },
  { title: 'Manage', items: [{ to: '/admin/users', label: 'Users', icon: <Users size={s} /> }, { to: '/admin/listings', label: 'Listings', icon: <Boxes size={s} /> }, { to: '/admin/areas', label: 'Groups', icon: <FolderTree size={s} /> }, { to: '/admin/categories', label: 'Categories', icon: <Tags size={s} /> }, { to: '/admin/audit-logs', label: 'Audit log', icon: <History size={s} /> }] },
];
const seeTheSite: NavGroup = { title: 'See the site', items: discover.items.slice(1) };

/** Admins who are not students get no shelf of their own. */
function groupsFor(user: CurrentUser): NavGroup[] {
  const staff = user.role === 'ADMIN' ? administration : user.role === 'MODERATOR' ? [moderation] : [];
  return user.student ? [discover, shelf, ...staff] : [...staff, seeTheSite];
}
function Navigation() {
  const user = useCurrentUser();
  const queue = useStaffQueue(user.role !== 'MEMBER').data;
  return (
    <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {groupsFor(user).map((group) => (
        <div key={group.title}>
          <p className="mb-1.5 px-3 text-xs font-medium text-muted">{group.title}</p>
          {group.items.map((item) => {
            const count = (queue && item.count?.(queue)) ?? 0;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn('group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-cta text-on-brand' : 'text-muted hover:bg-border/60 hover:text-text')}>
                {item.icon}{item.label}
                {count > 0 && <span aria-label={`${count} waiting`} className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-brand/15 px-1.5 text-[11px] font-bold text-accent tabular-nums group-aria-[current=page]:bg-white/25 group-aria-[current=page]:text-on-brand">{count}</span>}
              </NavLink>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function AccountFooter() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-2 border-t border-border p-3">
      <Link to="/profile" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 hover:bg-border/60">
        <Avatar name={user.fullName} url={user.avatarUrl} size="sm" />
        <span className="min-w-0"><span className="block truncate text-sm font-medium">{user.fullName}</span><span className="block text-xs text-muted">{roleLabels[user.role]}</span></span>
      </Link>
      <button type="button" aria-label="Log out" title="Log out" onClick={() => void logout().then(() => navigate('/'))} className="grid size-10 place-items-center rounded-xl text-muted hover:bg-border/60 hover:text-text"><LogOut size={18} /></button>
    </div>
  );
}

export function AppLayout({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const user = useCurrentUser();
  const unread = useUnreadCount(true).data ?? 0;
  useEffect(() => setOpen(false), [pathname]);
  const round = 'relative grid size-9 place-items-center rounded-xl border border-border bg-surface transition hover:border-brand';
  return (
    <div className="lg:pl-66">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-cta focus:px-4 focus:py-2 focus:text-on-brand">Skip to content</a>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn('fixed inset-y-0 left-0 z-50 flex w-66 flex-col border-r border-border bg-surface-2 dark:bg-surface lg:visible lg:translate-x-0 lg:transition-none', open ? 'translate-x-0 transition-transform' : 'invisible -translate-x-full')}>
        <div className="flex h-17 items-center justify-between px-5">
          <Link to="/" aria-label="ShareShelf home" className="flex"><Logo /></Link>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid size-9 place-items-center lg:hidden"><X size={20} /></button>
        </div>
        <Navigation />
        <AccountFooter />
      </aside>
      <header className="sticky top-0 z-30 flex h-17 items-center gap-3 border-b border-border bg-header px-5 backdrop-blur-md sm:px-8">
        <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="-ml-2 grid size-10 place-items-center rounded-full lg:hidden"><Menu /></button>
        {user.primaryArea && <Link to={`/communities/${user.primaryArea.id}`} className="hidden items-center gap-2 text-sm text-muted hover:text-text sm:flex"><GraduationCap size={16} className="text-accent" />{user.primaryArea.name}</Link>}
        <div className="ml-auto flex items-center gap-2">
          <ThemeMenu />
          <Link to="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} className={round}>
            <Bell size={16} />
            {unread > 0 && <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cta px-1 text-[11px] font-bold text-on-brand tabular-nums">{unread > 9 ? '9+' : unread}</span>}
          </Link>
          <Link to="/profile" aria-label="Your profile" className={cn(round, 'lg:hidden')}><UserRound size={16} /></Link>
          {user.student && <ButtonLink to="/items/new" size="sm"><Plus size={16} />List an item</ButtonLink>}
        </div>
      </header>
      <VerificationBanner user={user} />
      <main id="main" className="mx-auto max-w-6xl px-5 pt-8 pb-24 sm:px-8 sm:pt-10">{children ?? <Outlet />}</main>
    </div>
  );
}
