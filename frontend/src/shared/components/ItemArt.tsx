import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

/* Every object is drawn in a 100 by 100 box and stands on the line y = 92, so it can sit on any shelf. */
const B = 'var(--art-body)';
const A = 'var(--art-accent)';
const L = 'var(--art-light)';
const S = 'var(--art-soft)';

const things = {
  books: <><rect x="20" y="30" width="15" height="62" rx="2" fill={B} /><rect x="20" y="40" width="15" height="5" fill={A} /><rect x="37" y="22" width="18" height="70" rx="2" fill={A} /><rect x="42" y="32" width="8" height="18" rx="1" fill={L} /><path d="m60 34 15-5 17 60-15 4z" fill={S} /><path d="m63 44 14.500-4.500 1.500 5-14.500 4.500z" fill={B} /></>,
  calculator: <><rect x="28" y="16" width="44" height="76" rx="7" fill={B} /><rect x="34" y="23" width="32" height="17" rx="3" fill={L} /><path d="M56 34h6M50 34h3" stroke={B} strokeWidth="3" />{[48, 59, 70, 81].flatMap((y) => [34, 45.5, 57].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="9" height="7" rx="2" fill={x === 57 && y === 81 ? A : S} />))}</>,
  headphones: <><path d="M24 68V52a26 26 0 0 1 52 0v16" fill="none" stroke={B} strokeWidth="7" /><rect x="17" y="58" width="17" height="34" rx="7" fill={A} /><rect x="66" y="58" width="17" height="34" rx="7" fill={A} /><rect x="30" y="62" width="6" height="26" rx="3" fill={B} /><rect x="64" y="62" width="6" height="26" rx="3" fill={B} /></>,
  plug: <><path d="M14 90h30c14 0 6-22 20-22" fill="none" stroke={S} strokeWidth="5" /><rect x="40" y="30" width="38" height="34" rx="8" fill={B} transform="rotate(20 59 47)" /><path d="m57 10-5 16M75 17l-5 16" stroke={S} strokeWidth="6" /><path d="M60 38 50 52h10l-4 10 13-15H59z" fill={A} /><circle cx="14" cy="88" r="4" fill={B} /></>,
  camera: <><path d="M36 38l5-11h18l5 11z" fill={B} /><rect x="13" y="36" width="74" height="56" rx="8" fill={B} /><rect x="13" y="48" width="74" height="7" fill={A} /><circle cx="50" cy="65" r="21" fill={L} /><circle cx="50" cy="65" r="16" fill={B} /><circle cx="50" cy="65" r="8" fill={A} /><circle cx="45" cy="60" r="3" fill={L} /><rect x="20" y="30" width="10" height="6" rx="2" fill={S} /></>,
  cricket: <><g transform="rotate(12 45 60)"><rect x="42" y="10" width="7" height="30" rx="3" fill={B} /><path d="M37 38h17v48a8.500 8.500 0 0 1-17 0z" fill={S} /><path d="M37 38h17l-8.500 9z" fill={A} /></g><circle cx="74" cy="80" r="12" fill={A} /><path d="M67 71q7 9 5 20" fill="none" stroke={L} strokeWidth="2" /></>,
  plant: <><path d="M50 58C49 36 34 30 24 32c1 14 11 23 26 26zM50 52c0-22 13-32 26-32 1 17-9 29-26 32z" fill={B} /><path d="M50 66V40" stroke={B} strokeWidth="4" /><path d="M31 62h38l-5 30H36z" fill={A} /><rect x="28" y="58" width="44" height="9" rx="2" fill={A} /><path d="M33 67h34" stroke={B} strokeOpacity=".25" strokeWidth="3" /></>,
  flask: <><path d="M41 12h18v26l23 46a6 6 0 0 1-5 8H23a6 6 0 0 1-5-8l23-46z" fill={S} /><path d="M32 58h36l13 26a6 6 0 0 1-5 7H24a6 6 0 0 1-5-7z" fill={A} /><rect x="36" y="8" width="28" height="8" rx="3" fill={B} /><circle cx="42" cy="74" r="5" fill={L} /><circle cx="58" cy="68" r="3.500" fill={L} /></>,
  drill: <><path d="M20 28h42a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H20a6 6 0 0 1-6-6V34a6 6 0 0 1 6-6z" fill={A} /><path d="M70 34h9v12h-9zM79 38h14v4H79z" fill={S} /><path d="M24 50h18l5 30H29z" fill={B} /><rect x="22" y="78" width="32" height="14" rx="4" fill={B} /><rect x="42" y="54" width="6" height="10" rx="2" fill={S} /><path d="M24 36h16M24 42h16" stroke={B} strokeWidth="3" /></>,
  mixer: <><path d="M22 84h56v8H22z" fill={B} /><path d="M24 34h16v52H24z" fill={B} /><path d="M24 22h42a11 11 0 0 1 0 24H24z" fill={A} /><path d="M60 46v14" stroke={S} strokeWidth="5" /><path d="M44 58h36c0 16-7 26-18 26S44 74 44 58z" fill={S} /><circle cx="32" cy="34" r="4" fill={L} /></>,
  chair: <><path d="M32 14h30a5 5 0 0 1 5 5v36H27V19a5 5 0 0 1 5-5z" fill={A} /><path d="M35 23h24M35 32h24M35 41h24" stroke={B} strokeOpacity=".35" strokeWidth="4" /><rect x="23" y="54" width="48" height="10" rx="3" fill={B} /><path d="M28 63v29M66 63v29M28 78h38" stroke={B} strokeWidth="6" /></>,
  guitar: <><g transform="rotate(14 50 60)"><rect x="46" y="4" width="9" height="46" rx="2" fill={B} /><rect x="43" y="0" width="15" height="11" rx="3" fill={S} /><path d="M50.500 40c13 0 15 9 13 16 9 5 11 14 8 22-3 9-12 14-21 14s-18-5-21-14c-3-8-1-17 8-22-2-7 0-16 13-16z" fill={A} /><circle cx="50.500" cy="62" r="8" fill={B} /><path d="M41 80h19" stroke={B} strokeWidth="4" /><path d="M48.500 10v68M52.500 10v68" stroke={L} strokeOpacity=".6" /></g></>,
  circuit: <><rect x="16" y="34" width="68" height="50" rx="5" fill={B} /><rect x="38" y="48" width="24" height="22" rx="2" fill={A} />{[42, 50, 58].map((x) => <path key={x} d={`M${x} 48V34M${x} 70v14`} stroke={S} strokeWidth="2.500" />)}<circle cx="25" cy="44" r="3" fill={L} /><circle cx="75" cy="44" r="3" fill={L} /><circle cx="25" cy="75" r="3" fill={L} /><path d="M62 59h13v14" fill="none" stroke={S} strokeWidth="2.500" /><path d="M30 34V18M70 34V22" stroke={A} strokeWidth="4" /><circle cx="30" cy="15" r="6" fill={A} /><path d="M22 84v8M78 84v8" stroke={S} strokeWidth="6" /></>,
  box: <><path d="M16 42h68v50H16z" fill={A} /><path d="M12 30h36v14H12zM52 30h36v14H52z" fill={B} /><rect x="42" y="42" width="16" height="22" fill={L} /><path d="M24 78h14M24 84h9" stroke={B} strokeWidth="3" /></>,
} satisfies Record<string, ReactNode>;
export type ThingName = keyof typeof things;

export const Thing = ({ name }: { name: ThingName }) => <g strokeLinecap="round">{things[name]}</g>;

const keywords: [RegExp, ThingName][] = [
  [/book|academic/, 'books'], [/calculator/, 'calculator'], [/camera|photo/, 'camera'], [/electronic/, 'plug'], [/sport/, 'cricket'], [/garden/, 'plant'], [/lab/, 'flask'],
  [/kitchen/, 'mixer'], [/household/, 'chair'], [/music/, 'guitar'], [/project/, 'circuit'], [/tool/, 'drill'],
];
/** Categories are managed by administrators, so unknown ones fall back to a box. */
export const thingFor = (slug: string): ThingName => keywords.find(([pattern]) => pattern.test(slug))?.[1] ?? 'box';

/** The owner's photo, or an illustration of the category standing on a shelf when there is none. */
export function ItemPicture({ url, slug, alt, className }: { url: string | null; slug: string; alt: string; className?: string }) {
  if (url) return <img src={url} alt={alt} loading="lazy" className={cn('object-cover', className)} />;
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`Illustration for ${alt}`}>
      <rect x="-200" y="-150" width="600" height="450" fill="var(--art-wall)" />
      <circle cx="100" cy="66" r="52" fill="var(--art-accent)" opacity=".1" />
      <rect x="-200" y="122" width="600" height="7" fill="var(--art-shelf)" />
      <rect x="-200" y="129" width="600" height="200" fill="var(--art-shelf)" opacity=".35" />
      <svg x="52" y="30" width="96" height="100" viewBox="0 0 100 100" overflow="visible"><Thing name={thingFor(slug)} /></svg>
    </svg>
  );
}
