import { cn } from '@/shared/utils/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('size-10', className)} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" aria-hidden>
      <circle cx="24" cy="24" r="22" stroke="var(--color-brand)" strokeWidth="1.4" />
      <path d="M11 22.5 24 11.5l13 11M14.5 20.5V35h19V20.5M14.5 27.8h19" stroke="currentColor" />
      <path d="M18.5 27.6v-4.4M21.8 27.6v-6M29.5 34.8v-4h-4v4" stroke="var(--color-brand)" />
    </svg>
  );
}
export const Logo = ({ className }: { className?: string }) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <LogoMark />
    <span className="text-[21px] font-bold tracking-[-0.03em]">ShareShelf</span>
  </span>
);
