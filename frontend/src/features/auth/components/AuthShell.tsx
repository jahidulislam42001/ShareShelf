import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ThemeMenu } from '@/app/layouts/ThemeMenu';
import { StudentIdCard } from '@/features/student/components/StudentIdCard';
import { Logo } from '@/shared/components/Brand';
import { Scene } from '@/shared/components/Scene';
import { university } from '@/shared/config/university';
import type { StudentIdentity } from '@/shared/types/domain';

interface Props {
  title: string;
  intro?: ReactNode;
  headline: string;
  /** What the form holds so far. The card on the lanyard fills in with it. */
  card?: Partial<StudentIdentity>;
  staff?: boolean;
  /** The link to the other form, in the top corner. */
  switchTo?: ReactNode;
  children: ReactNode;
}
/** Log in, sign up and password pages: the form on one side, the campus gate with a hanging student card on the other. */
export function AuthShell({ title, intro, headline, card = {}, staff, switchTo, children }: Props) {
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
      <aside aria-hidden className="relative isolate order-first h-52 overflow-hidden bg-panel text-on-panel lg:order-none lg:h-auto">
        <div className="absolute inset-0 lg:sticky lg:top-0 lg:h-svh lg:min-h-170 lg:overflow-hidden">
          <Scene className="-z-10 lg:bottom-32!" variant="gate" />
          <div className="swing absolute top-0 left-1/2 -ml-43 xl:left-[62%] hidden w-86 lg:block">
            <div className="mx-auto h-[9vh] w-6.5 bg-[repeating-linear-gradient(180deg,#f54a00_0_10px,#ca3500_10px_20px)]" />
            <div className="relative z-10 mx-auto -mt-1 h-7 w-11 rounded-md border border-black/25 bg-linear-to-b from-[#e5e7ee] to-[#aab2c5]" />
            <StudentIdCard identity={card} status={staff ? 'STAFF' : null} className="-mt-2.5" />
          </div>
          <p className="display absolute inset-x-0 bottom-0 hidden h-32 items-center bg-bg/92 px-10 text-[clamp(1.35rem,1.9vw,1.75rem)] leading-snug lg:flex xl:px-14">{headline}</p>
        </div>
      </aside>
    </div>
  );
}
