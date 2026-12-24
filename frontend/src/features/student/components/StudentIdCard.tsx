import { UserRound } from 'lucide-react';
import { LogoMark } from '@/shared/components/Brand';
import { university } from '@/shared/config/university';
import type { StudentIdentity } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';

interface Props { identity: Partial<StudentIdentity>; photoUrl?: string | null; status?: 'VERIFIED' | 'STAFF' | null; className?: string }

/** A ShareShelf member card. It shows checked details, and is not a copy of the university's own card. */
export function StudentIdCard({ identity, photoUrl, status, className }: Props) {
  const name = identity.fullName?.trim();
  const digits = identity.studentId?.replace(/\D/g, '') || '0123456789';
  const facts = [['Department', identity.department], ['Year', identity.academicYear], ['Student ID', identity.studentId]] as const;
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border-2 border-brand/70 bg-surface text-text shadow-[0_28px_60px_-22px_rgba(28,25,23,0.55)]', className)}>
      <div className="flex items-center gap-2.5 bg-ink px-5 py-3 text-white dark:bg-surface-2">
        <LogoMark className="size-8" /><span className="leading-tight"><span className="block text-[15px] font-bold tracking-tight">ShareShelf</span><span className="block text-[11px] text-white/75">{status === 'STAFF' ? 'Staff member' : `${university.shortName} student member`}</span></span>
      </div>
      <div className="flex gap-4 px-5 pt-5">
        <div className="grid h-28 w-23 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand/10 text-5xl font-extrabold text-accent">
          {photoUrl ? <img src={photoUrl} alt="" className="size-full object-cover" /> : name ? name.charAt(0).toUpperCase() : <UserRound size={44} strokeWidth={1.5} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn('text-[21px] leading-tight font-bold tracking-tight wrap-anywhere', !name && 'text-muted')}>{name || 'Your name'}</p>
          {status !== 'STAFF' && <dl className="mt-3 space-y-1.5 text-[13px] leading-snug">{facts.map(([label, value]) => <div key={label}><dt className="sr-only">{label}</dt><dd className={value ? 'font-medium' : 'text-muted'}>{value || label}</dd></div>)}</dl>}
          {status === 'STAFF' && <p className="mt-3 text-[13px] text-muted">Checks student IDs and settles disputes.</p>}
        </div>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4 border-t border-dashed border-border px-5 py-4">
        <span aria-hidden className="flex h-9 items-stretch gap-[2px]">{[...digits, ...digits.slice(0, 8)].map((d, i) => <span key={i} className="bg-text" style={{ width: 1 + (Number(d) % 4) }} />)}</span>
        {status === 'VERIFIED' ? <span className="-rotate-6 rounded-md border-2 border-success px-2.5 py-1 text-[13px] font-extrabold text-success">Verified</span> : <span className="text-[13px] text-muted">{status === 'STAFF' ? 'Staff access' : 'Not verified yet'}</span>}
      </div>
    </div>
  );
}
