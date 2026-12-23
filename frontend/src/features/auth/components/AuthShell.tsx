import type { ReactNode } from 'react';
import { ShelfBuilding } from '@/features/home/components/ShelfBuilding';

export function AuthShell({ title, headline, children }: { title: string; headline: string; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4.25rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy text-white lg:block">
        <ShelfBuilding className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <p className="display absolute inset-x-10 bottom-12 max-w-lg text-[clamp(2rem,3vw,2.75rem)] xl:inset-x-14">{headline}</p>
      </div>
      <div className="grid place-items-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-120 rounded-2xl border border-border bg-surface p-6 shadow-[0_24px_60px_-24px_rgba(10,16,36,0.25)] sm:p-9">
          <h1 className="mb-7 text-center text-[32px]">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
