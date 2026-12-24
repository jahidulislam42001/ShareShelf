import { useId, type ReactNode } from 'react';
import { university } from '@/shared/config/university';

const orange = '#d9502a', black = '#262a30', rail = 21;

/** One side of the ribbon, drawn straight up from its end at 0,0. Only the lower part is seen: the top runs off the page. */
function Strap({ angle, down, weave }: { angle: number; down?: boolean; weave: string }) {
  const block = (y: number) => (
    <g key={y}>
      <rect x={-rail} y={y} width={rail * 2} height="82" fill={orange} />
      {/* The letters run along the ribbon. */}
      <path transform={`translate(0 ${y + 41}) rotate(${down ? 90 : -90})`} d="M-29-12v12a10 10 0 0 0 20 0v-12M0-12v23M9-12v12a10 10 0 0 0 20 0v-12" fill="none" stroke={black} strokeWidth="6.5" />
    </g>
  );
  return (
    <g transform={`rotate(${angle})`}>
      <rect x={-rail} y="-900" width={rail * 2} height="905" fill={black} />
      {[-134, -434, -734].map(block)}
      {[-243, -543, -843].map((y) => <text key={y} transform={`translate(0 ${y}) rotate(${down ? 90 : -90})`} textAnchor="middle" dominantBaseline="central" textLength="206" lengthAdjust="spacingAndGlyphs" fontSize="12" fontFamily="Arial, Helvetica, sans-serif" fontWeight="500" fill="#e2633c">{university.name.toUpperCase()}</text>)}
      <rect x={-rail} y="-900" width={rail * 2} height="905" fill={`url(#${weave})`} />
    </g>
  );
}

/** The university's ribbon with its metal hook and clear holder. What is passed in hangs inside the holder. */
export function Lanyard({ children }: { children: ReactNode }) {
  const id = useId(), weave = `${id}weave`, steel = `${id}steel`;
  return (
    <div className="drop-shadow-[0_18px_22px_rgba(28,25,23,0.35)]">
      <div className="h-[37svh] min-h-66">
        {/* Drawn from the hook upwards, so a taller window shows more ribbon. */}
        <svg viewBox="0 0 400 1000" className="absolute bottom-full left-0 w-full translate-y-[calc(37svh_+_1.4rem)] overflow-visible [@media(max-height:44.5rem)]:translate-y-[calc(16.5rem_+_1.4rem)]">
          <defs>
            <linearGradient id={weave}><stop stopColor="#000" stopOpacity=".35" /><stop offset=".2" stopColor="#fff" stopOpacity=".07" /><stop offset=".75" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
            <linearGradient id={steel}><stop stopColor="#6b6f75" /><stop offset=".35" stopColor="#f3f4f6" /><stop offset=".6" stopColor="#b9bdc4" /><stop offset="1" stopColor="#5d6167" /></linearGradient>
          </defs>
          <g transform="translate(200 904)">
            <Strap angle={10} weave={weave} down /><Strap angle={-10} weave={weave} />
            <path d="M-23-46h46V4a3 3 0 0 1-3 3h-40a3 3 0 0 1-3-3z" fill="#1c1f24" /><path d="M-23-46h46" stroke="#3b4048" strokeWidth="1.5" />
            <circle cy="-20" r="8" fill="#33373d" /><circle cx="-2" cy="-22.5" r="3" fill="#6b6f75" />
            <path d="M-24 5v5a24 24 0 0 0 48 0V5" fill="none" stroke={`url(#${steel})`} strokeWidth="5.5" /><path d="M-24 6h48" stroke="#4b4f55" strokeWidth="4" />
            <rect x="-9" y="28" width="18" height="13" rx="3" fill={`url(#${steel})`} />
            <path d="M-8 40H8l4 12-5 36a7 7 0 0 1-14 0l-5-36z" fill={`url(#${steel})`} stroke="#5d6167" strokeWidth=".8" />
          </g>
        </svg>
      </div>
      <div className="relative aspect-[400/306]">
        <svg viewBox="0 0 400 306" className="absolute inset-0 size-full">
          <path fillRule="evenodd" d="M64 0H336L400 56V292a14 14 0 0 1-14 14H14A14 14 0 0 1 0 292V56zM176 22a6 6 0 0 0 0 12h48a6 6 0 0 0 0-12zM126 28a9 9 0 1 0-18 0 9 9 0 0 0 18 0zM292 28a9 9 0 1 0-18 0 9 9 0 0 0 18 0z" fill="#8f888b" fillOpacity=".82" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
          <path d="M10 60 68 9h264l58 51" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="2" />
        </svg>
        <div className="absolute top-[19.5%] left-[4.25%] w-[91.5%]">{children}</div>
        {/* The hook passes through the slot. */}
        <svg viewBox="0 0 400 306" className="absolute inset-0 size-full"><path d="M190 0h20l-3 28a7 7 0 0 1-14 0z" fill={`url(#${steel})`} /><path d="M18 64 150 64 60 292H18z" fill="#fff" opacity=".1" /></svg>
      </div>
    </div>
  );
}
