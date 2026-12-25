import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ThemeMenu } from '@/app/layouts/ThemeMenu';
import { StudentIdCard } from '@/features/student/components/StudentIdCard';
import { Logo } from '@/shared/components/Brand';
import { Scene } from '@/shared/components/Scene';
import { university } from '@/shared/config/university';
import type { StudentIdentity } from '@/shared/types/domain';
import { Lanyard } from './Lanyard';

interface Props {
  title: string;
  intro?: ReactNode;
  headline: string;
  /** What the form holds so far. The card on the lanyard fills in with it. */
  card?: Partial<StudentIdentity>;
  /** Shows an admin card instead of a student card. */
  admin?: boolean;
  /** The link to the other form, in the top corner. */
  switchTo?: ReactNode;
  children: ReactNode;
}
/** Log in, sign up and password pages: the form on one side, the campus gate with a hanging student card on the other. */
export function AuthShell({ title, intro, headline, card = {}, admin, switchTo, children }: Props) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      <main id="main" className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center gap-4">
          <Link to="/" aria-label="ShareShelf home" className="mr-auto flex"><Logo className="max-[26rem]:[&>span]:hidden" /></Link>
          {switchTo && <p className="text-right text-sm text-muted">{switchTo}</p>}
          <ThemeMenu />
        </div>
        <div className="m-auto w-full max-w-120 py-10 lg:py-14">
          <h1 className="text-[clamp(2.5rem,2rem+2vw,3.75rem)] leading-none">{title}</h1>
          {intro && <p className="mt-4 text-muted">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
        <p className="mx-auto max-w-120 text-center text-xs leading-relaxed text-muted">{university.disclaimer}</p>
      </main>
      <aside aria-hidden className="relative isolate order-first h-52 overflow-hidden bg-panel text-on-panel lg:order-none lg:h-auto lg:overflow-visible">
        <div className="absolute inset-0 lg:sticky lg:top-0 lg:h-svh lg:min-h-110 lg:overflow-hidden">
          <Scene className="-z-10 lg:bottom-32! [@media(max-height:44rem)]:lg:bottom-24!" variant="gate" />
          {/* The width follows the height of the window, so the whole card fits on a short screen. */}
          <div className="absolute top-0 left-1/2 hidden w-[min(21rem,48svh)] -translate-x-1/2 lg:block xl:left-[63%] xl:w-[min(22.5rem,48svh)]">
            <div className="swing"><Lanyard><StudentIdCard identity={card} status={admin ? 'ADMIN' : null} /></Lanyard></div>
          </div>
          <p className="display absolute inset-x-0 bottom-0 hidden h-32 [@media(max-height:44rem)]:h-24 items-center bg-bg/92 px-10 text-[clamp(1.35rem,1.9vw,1.75rem)] leading-snug lg:flex xl:px-14">{headline}</p>
        </div>
      </aside>
    </div>
  );
}
