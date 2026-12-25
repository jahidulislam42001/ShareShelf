import { LogoMark } from '@/shared/components/Brand';
import { university } from '@/shared/config/university';
import type { StudentIdentity } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { FreshText } from './FreshText';

interface Props { identity: Partial<StudentIdentity>; photoUrl?: string | null; status?: 'VERIFIED' | 'ADMIN' | null; className?: string }

/** 0112430001 as it is printed on a card: 011 243 0001. */
const spaced = (id: string) => id.replace(/^(\d{3})(\d{1,3})?(\d+)?$/, (_, a: string, b = '', c = '') => [a, b, c].filter(Boolean).join(' '));

/** A plain portrait in shirt and tie, until there is a photo. */
const Portrait = () => (
  <svg viewBox="0 0 100 116" className="size-full">
    <rect width="100" height="116" fill="#dfe6ec" />
    <path d="M0 116V98q4-10 34-18h32q30 8 34 18v18z" fill="#1f3f8f" /><path d="m36 79 14 13 14-13 4 8-13 12-5-6-5 6-13-12z" fill="#2c51aa" /><path d="m46 92 4-2 4 2 3 24H43z" fill="#4a3a3c" />
    <path d="M40 62h20v20L50 91 40 82z" fill="#c99a7c" /><ellipse cx="50" cy="46" rx="21" ry="25" fill="#dcb094" />
    <path d="M27 46q-3-32 23-33 27 0 24 33l-4-3q1-13-7-17-14 6-29 1-4 5-3 16z" fill="#26211f" />
  </svg>
);

/**
 * A ShareShelf member card, laid out like the student cards of the university.
 * An admin card shows the position in place of the department.
 * It carries ShareShelf's own name and mark, so it can't pass for the official card.
 * Sizes follow the width of the card, and it stays white in both themes, like a real one.
 */
export function StudentIdCard({ identity, photoUrl, status, className }: Props) {
  const admin = status === 'ADMIN', name = identity.fullName?.trim(), id = identity.studentId?.trim() ?? '';
  // A long department takes the whole row, and the university line makes room for it.
  const long = (identity.department?.length ?? 0) > 34;
  const fact = (label: string, value: string | undefined, empty: string, wide?: boolean, whole?: boolean) => (
    <div className={cn('min-w-0', wide && 'col-span-2')}>
      <dt className="text-[2.7cqw] leading-tight tracking-wide text-[#c2401c] uppercase">{label}</dt>
      <dd className={cn('text-[3.7cqw] leading-[1.12] font-bold wrap-anywhere', value ? 'text-[#33373d]' : 'text-[#6f757c]')}><FreshText text={value ?? ''} whole={whole} />{!value && empty}</dd>
    </div>
  );
  return (
    <div className={cn('@container', className)}>
      <div className="relative flex aspect-[1.6] flex-col overflow-hidden rounded-[3cqw] bg-linear-to-br from-[#fbfcfd] to-[#e6ebef] font-[Arial,Helvetica,sans-serif] text-[#33373d] shadow-[0_18px_40px_-18px_rgba(28,25,23,0.5)]">
        <div className="flex min-h-0 flex-1 px-[5.5cqw] pt-[3cqw]">
          <div className="flex min-w-0 flex-1 flex-col pr-[3cqw]">
            <div className="flex items-center gap-[2.5cqw]">
              <LogoMark className="size-[14cqw] shrink-0 [--color-brand:#c2401c]" />
              <span className="font-bold">
                <span className="block text-[6.8cqw] leading-[0.95] tracking-tight">SHARESHELF</span>
                <span className="block text-[3.6cqw] leading-[1.15]">{admin ? 'ADMINISTRATOR' : `${university.shortName} STUDENT MEMBER`}</span>
              </span>
            </div>
            <dl className="mt-[3cqw] grid grid-cols-[1.35fr_1fr] gap-x-[2cqw] gap-y-[1.6cqw]">
              {fact(admin ? 'Name' : 'Student name', name, 'Your name', true)}
              {admin ? fact('Position', identity.department, 'Your position', true) : <>
                {fact('Department', identity.department, 'Your department', long, true)}
                {fact('Year', identity.academicYear, 'Your year', false, true)}
                {!long && fact('University', university.shortName, '')}
                {fact('Status', status === 'VERIFIED' ? 'Verified' : 'Not verified', '')}
              </>}
            </dl>
          </div>
          <div className="flex w-[25cqw] shrink-0 flex-col items-center">
            <p className="text-[3.2cqw] font-bold tracking-wide">{admin ? 'ADMIN' : 'STUDENT'}</p>
            <div className="mt-[1.5cqw] aspect-[0.88] w-[23.5cqw] overflow-hidden rounded-[2cqw]">{photoUrl ? <img src={photoUrl} alt="" className="size-full object-cover" /> : <Portrait />}</div>
            <p className="mt-auto h-[5cqw] w-[29cqw] truncate px-[0.5cqw] text-center font-[Caveat,cursive] text-[4.6cqw] leading-none text-[#1c1d22]"><FreshText text={name ?? ''} /></p>
            <p className="mb-[1.2cqw] text-[2.5cqw] leading-tight font-bold whitespace-nowrap">Holder’s signature</p>
          </div>
        </div>
        <div className="flex h-[10.5cqw] shrink-0 items-center justify-between bg-[#c8462c] px-[5.5cqw] font-bold text-white">
          <span className="text-[3.8cqw] whitespace-nowrap">{admin ? 'ADMIN ACCESS' : <>STUDENT ID: <span className="ml-[1cqw] [--fresh:#d3120c] [--fresh-back:#fff] [--fresh-glow:transparent]"><FreshText text={spaced(id)} />{!id && '011 000 0000'}</span></>}</span>
          <span className="text-[3cqw]">ShareShelf</span>
        </div>
      </div>
    </div>
  );
}
