import type { ReactNode } from 'react';
import { ItemPicture } from '@/shared/components/ItemArt';
import { Scene } from '@/shared/components/Scene';
import { formatMoney } from '@/shared/lib/money';

/** A price tag on a string, like the ones owners fill in for their own things. */
function HangingTag() {
  return (
    <div aria-hidden className="swing absolute top-0 left-1/2 -ml-36 w-72">
      <div className="mx-auto h-14 w-3 xl:h-20 bg-gold" /><div className="mx-auto -mt-1 size-7 rounded-full border-[5px] border-[#c9bfa8]" />
      <div className="-mt-2 overflow-hidden rounded-2xl bg-white text-navy shadow-2xl">
        <ItemPicture url={null} slug="cameras" alt="" className="h-36 w-full" />
        <div className="p-5"><p className="text-lg font-bold">Your camera</p><p className="mt-0.5 text-sm text-[#5b6472]">Lent to a neighbour for 3 days</p>
          <p className="mt-4 flex items-baseline justify-between border-t border-dashed border-[#c9bfa8] pt-4 text-sm text-[#5b6472]">You earn<span className="text-2xl font-extrabold text-[#b45309]">{formatMoney(1800)}</span></p></div>
      </div>
    </div>
  );
}
export function AuthShell({ title, headline, intro, children }: { title: string; headline: string; intro?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4.5rem)] lg:grid-cols-2">
      <div className="grid place-items-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <h1 className="text-[clamp(2.2rem,4vw,3rem)]">{title}</h1>
          {intro && <p className="mt-3 text-muted">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative isolate hidden overflow-hidden bg-navy text-white lg:block">
        <div className="sticky top-18 h-[calc(100svh-4.5rem)] min-h-160">
          <Scene className="-z-10 bottom-28!" variant="side" />
          <HangingTag />
          <p className="display absolute inset-x-0 bottom-0 flex h-28 items-center bg-[#1a2350] px-10 text-[26px] leading-snug xl:px-14">{headline}</p>
        </div>
      </div>
    </div>
  );
}
