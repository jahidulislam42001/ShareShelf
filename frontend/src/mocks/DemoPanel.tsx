import { FlaskConical, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { tokenStore } from '@/shared/lib/tokenStore';
import { db, resetDatabase } from './db';
import { DEMO_PASSWORD, demoAccounts } from './seed';

/** Development helper: says that the data is simulated, switches accounts and shows "sent" emails. */
export function DemoPanel({ navigate }: { navigate: (path: string) => void }) {
  const [open, setOpen] = useState(false);
  const { user, login } = useAuth();
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="fixed right-4 bottom-4 z-60 flex h-10 items-center gap-2 rounded-full border border-white/15 bg-ink px-4 text-[13px] max-sm:w-10 max-sm:justify-center max-sm:px-0 short:w-10 short:justify-center short:px-0 font-medium text-white shadow-xl"><FlaskConical size={15} className="text-brand" /><span className="max-sm:sr-only short:sr-only">Demo data</span></button>;
  const go = (path: string) => { setOpen(false); navigate(path); };
  const row = 'block w-full rounded-xl border border-white/15 px-4 py-2.5 text-left text-sm hover:border-brand';
  return (
    <section aria-label="Demo data" className="fixed right-4 bottom-4 z-60 max-h-[80vh] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/15 bg-ink p-5 text-white shadow-2xl">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-xl">Demo data</h2><button type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <p className="text-sm text-white/70">There is no server yet. Everything you see is simulated in this browser, with fictional students. Please don’t upload a real ID card here.</p>
      <p className="mt-5 mb-2 text-sm font-medium">Log in as</p>
      <div className="space-y-2">{demoAccounts.map((a) => <button key={a.email} type="button" className={row} disabled={user?.email === a.email} onClick={() => void login({ email: a.email, password: DEMO_PASSWORD }, false).then(() => go(a.label === 'Admin' ? '/admin' : '/dashboard'))}>{a.label}{user?.email === a.email && ' (you)'}</button>)}</div>
      <p className="mt-5 mb-2 text-sm font-medium">Emails sent</p>
      {db.emails.length === 0 ? <p className="text-sm text-white/60">None yet. Sign up, or ask for a password reset.</p> : <div className="space-y-2">{db.emails.slice(0, 5).map((e) => <button key={e.id} type="button" className={row} disabled={e.used} onClick={() => go(e.link)}>{e.subject}{e.used && ' (used)'}<span className="block truncate text-white/60">{e.to}</span></button>)}</div>}
      <button type="button" className="mt-5 text-sm font-medium text-brand underline underline-offset-4" onClick={() => { resetDatabase(); tokenStore.clear(); window.location.reload(); }}>Reset demo data</button>
    </section>
  );
}
