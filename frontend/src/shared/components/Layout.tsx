import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { Scene } from './Scene';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('rounded-2xl border border-border bg-surface p-5 sm:p-7', className)}>{children}</section>;
}
export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl leading-tight">{children}</h2>
      {action}
    </div>
  );
}
export function PageHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,4vw,2.75rem)]">{title}</h1>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-muted">{description}</p>}
      </div>
      {action}
    </header>
  );
}
/** A page header on the neighbourhood street, for the pages people land on. */
export function SceneBanner({ title, description, children, className }: { title: ReactNode; description?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <header className={cn('relative isolate mb-8 overflow-hidden rounded-3xl bg-panel text-on-panel', className)}>
      <Scene variant="banner" className="-z-20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-panel/94 from-40% to-panel/60 sm:from-panel sm:from-32% sm:via-panel/60 sm:via-46% sm:to-transparent sm:to-62%" />
      <div className="flex min-h-60 max-w-lg flex-col justify-center px-6 py-10 sm:min-h-68 sm:px-10">
        <h1 className="text-[clamp(2.1rem,4.4vw,3.3rem)]">{title}</h1>
        {description && <p className="mt-3 text-base leading-relaxed text-on-panel/80">{description}</p>}
        {children}
      </div>
    </header>
  );
}
export const PillBadge = ({ icon, children, onPanel }: { icon?: ReactNode; children: ReactNode; onPanel?: boolean }) => (
  <p className={cn('inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold', onPanel ? 'border-on-panel/20 bg-panel-card text-on-panel backdrop-blur-sm' : 'border-gold/50 bg-gold/10 text-accent')}>{icon}{children}</p>
);
/** Centred heading that opens a section of a public page. */
export const SectionHead = ({ title, text }: { title: string; text?: string }) => (
  <div className="reveal mx-auto mb-12 max-w-3xl text-center">
    <h2 className="text-sweep text-[clamp(2rem,4vw,3rem)]">{title}</h2>
    {text && <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted">{text}</p>}
  </div>
);
/** Page body for public pages, below the fixed site header. */
export const Container = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8', className)}>{children}</div>
);
