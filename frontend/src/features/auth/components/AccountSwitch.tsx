import { GraduationCap, ShieldCheck } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

/** Which side of the log in and sign up pages is open. It lives in the address, so a link can lead straight to the admin side. */
export function useAdminSide(): [admin: boolean, choose: (admin: boolean) => void] {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  return [params.get('as') === 'admin', (admin) => setParams(admin ? { as: 'admin' } : {}, { replace: true, state })];
}

const sides = [
  { admin: false, label: 'As student', Icon: GraduationCap },
  { admin: true, label: 'As admin', Icon: ShieldCheck },
];
export function AccountSwitch({ label, admin, onChange }: { label: string; admin: boolean; onChange: (admin: boolean) => void }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-2 p-1">
      {sides.map((s) => (
        <button key={s.label} type="button" aria-pressed={s.admin === admin} onClick={() => onChange(s.admin)} className={cn('flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition', s.admin === admin ? 'bg-cta text-on-brand' : 'text-muted hover:text-text')}>
          <s.Icon size={18} />{s.label}
        </button>
      ))}
    </div>
  );
}
