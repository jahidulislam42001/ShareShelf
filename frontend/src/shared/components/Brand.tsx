import { cn } from '@/shared/utils/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('size-10', className)} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" aria-hidden>
      <circle cx="24" cy="24" r="22" stroke="#f59e0b" strokeWidth="1.4" />
      <path d="M11 22.5 24 11.5l13 11M14.5 20.5V35h19V20.5M14.5 27.8h19" stroke="currentColor" />
      <path d="M18.5 27.6v-4.4M21.8 27.6v-6M29.5 34.8v-4h-4v4" stroke="#f59e0b" />
    </svg>
  );
}
export const Logo = ({ className }: { className?: string }) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <LogoMark />
    <span className="font-serif text-[22px] font-medium tracking-[-0.04em]">ShareShelf</span>
  </span>
);
export const Eyebrow = ({ children, line, className }: { children: string; line?: boolean; className?: string }) => (
  <p className={cn('eyebrow flex items-center gap-3 text-accent', className)}>
    {line && <span className="h-px w-10 bg-accent/50" />}
    {children}
  </p>
);
