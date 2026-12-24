import { useId, type CSSProperties } from 'react';
import { cn } from '@/shared/utils/cn';
import { Thing, type ThingName } from './ItemArt';

/* The UIU campus with a lending shelf in front of it: by day in the light theme, by night in the dark one.
   The drawing is 1440 by 900 with the ground at y = 790. The --scene-* colours are in styles/index.css. */
const GROUND = 790;
const orange = '#f54a00', rust = '#9f2d00', ink = '#292524', cream = '#fff7ed', slate = '#45556c';
const fill = (name: string) => `var(--scene-${name})`;
const artOnCream = { '--art-body': '#44403b', '--art-accent': orange, '--art-light': '#fffaf5', '--art-soft': '#b8a998' } as CSSProperties;

/** One face of a building, seen from below: its sides lean together towards the top, and the roof can slope. */
interface Face { top: [left: number, right: number]; base: [left: number, right: number]; y: number; slope?: number }
type Point = (u: number, t: number) => string;
/** Turns a place on the face into the drawing: u runs left to right, t from the roof (0) to the ground (1). */
const place = ({ top, base, y, slope = 0 }: Face): Point => (u, t) => {
  const left = top[0] + (base[0] - top[0]) * t, right = top[1] + (base[1] - top[1]) * t, roof = y + slope * u;
  return `${(left + (right - left) * u).toFixed(1)} ${(roof + (GROUND - roof) * t).toFixed(1)}`;
};
const quad = (at: Point, u1: number, u2: number, t1: number, t2: number) => `M${at(u1, t1)}L${at(u2, t1)}L${at(u2, t2)}L${at(u1, t2)}z`;

/** Open floors between pale slabs: windows, plain panels, and balconies that shift from floor to floor. */
function Floors({ face, floors, from = 0, seed }: { face: Face; floors: number; from?: number; seed: number }) {
  const at = place(face), step = (1 - from) / floors;
  const height = GROUND - face.y, slab = 7 / height, width = face.top[1] - face.top[0], edge = 6 / width;
  return (
    <g>
      <path d={quad(at, 0, 1, from, 1)} fill={fill('recess')} />
      {Array.from({ length: floors }, (_, r) => {
        const t = from + r * step, key = seed + r * 7, start = [0.06, 0.3, 0.16, 0.42, 0.1][key % 5] ?? 0, span = [0.5, 0.62, 0.42, 0.54][key % 4] ?? 0.5;
        const end = Math.min(start + span, 0.95), panes = Math.max(3, Math.round((width * (end - start)) / 13)), rail = [0.36, 0.06, 0.46, 0.2, 0.52, 0.12][key % 6] ?? 0;
        const top = t + slab, bottom = t + step;
        return (
          <g key={r}>
            {key % 3 !== 0 && <path d={key % 2 ? quad(at, end, 1, top, bottom) : quad(at, 0, start, top, bottom)} fill={fill('plain')} />}
            <path d={quad(at, start, end, top, bottom)} fill={fill('glass')} />
            <path d={quad(at, start + (end - start) * 0.4, start + (end - start) * (key % 4 ? 0.62 : 0.8), top, bottom)} fill={fill('curtain')} />
            {key % 11 === 3 && <path d={quad(at, start, start + (end - start) * 0.38, top, bottom)} fill={fill('lit')} />}
            <path d={`${Array.from({ length: panes - 1 }, (_, c) => { const u = start + ((end - start) * (c + 1)) / panes; return `M${at(u, top)}L${at(u, bottom)}`; }).join('')}M${at(start, t + step * 0.45)}L${at(end, t + step * 0.45)}`} stroke={fill('frame')} strokeWidth="1.200" opacity=".55" fill="none" />
            {key % 3 !== 1 && <path d={quad(at, rail, rail + 0.42, bottom - step * 0.36, bottom)} fill={fill('rail')} />}
            <path d={quad(at, -0.01, 1.01, t, top)} fill={fill('slab')} />
            <path d={quad(at, 0, 1, top, top + slab * 0.5)} fill="#000" opacity=".16" />
          </g>
        );
      })}
      <path d={quad(at, 0, edge, from, 1) + quad(at, 1 - edge, 1, from, 1)} fill={fill('wall')} />
    </g>
  );
}
/** The slab, the lift housing and the railing line on top of a block. */
function Roof({ face, hut = 0.24, line }: { face: Face; hut?: number; line?: boolean }) {
  const { top: [l, r], y, slope = 0 } = face, w = r - l, hy = y + slope * hut;
  return (
    <g>
      <rect x={l + w * hut} y={hy - 20} width={w * 0.2} height="18" fill={fill('hut')} />
      {line && <path d={`M${l} ${y - 22}L${r + 4} ${y - 22 + slope}`} stroke={fill('line')} strokeWidth="1.800" />}
      <path d={`M${l - 5} ${y - 7}L${r + 5} ${y - 7 + slope}v9L${l - 5} ${y + 2}z`} fill={fill('slab')} />
    </g>
  );
}
function Brick({ face, pattern }: { face: Face; pattern: string }) {
  const at = place(face);
  return (
    <g>
      <path d={quad(at, 0, 1, 0, 1)} fill={fill('brick')} /><path d={quad(at, 0, 1, 0, 1)} fill={`url(#${pattern})`} />
      <path d={Array.from({ length: 7 }, (_, i) => `M${at(0, (i + 1) / 8)}L${at(1, (i + 1) / 8)}`).join('')} stroke={fill('slab')} strokeWidth="1.500" opacity=".55" />
      <path d={`M${at(0, 0)}L${at(1, 0)}`} stroke={fill('slab')} strokeWidth="5" />
    </g>
  );
}
const tower: Face = { top: [652, 846], base: [636, 844], y: 148 };
/** The dark wall at the top of the tower. */
function SignWall() {
  const at = place(tower);
  return (
    <g>
      <path d={quad(at, 0, 1, 0, 0.23)} fill={fill('sign-wall')} />
      <path d={`${[0.2, 0.4, 0.6, 0.8].map((u) => `M${at(u, 0)}L${at(u, 0.23)}`).join('')}M${at(0, 0.115)}L${at(1, 0.115)}`} stroke="#fff" strokeWidth="1" opacity=".07" />
    </g>
  );
}
/** The university's letters on the tower. They glow at night, so they are drawn over the night shade. */
function Letters({ halo }: { halo: string }) {
  const letters = 'M682 184v46a20 20 0 0 0 40 0v-46M749 184v66M776 184v46a20 20 0 0 0 40 0v-46';
  return (
    <g fill="none">
      <ellipse cx="749" cy="218" rx="160" ry="96" fill={`url(#${halo})`} style={{ opacity: fill('sign-glow') }} />
      <path d={letters} stroke={fill('sign-edge')} strokeWidth="15" /><path d={letters} stroke={fill('sign')} strokeWidth="9" />
    </g>
  );
}

/** A broad crown with a shaded underside, on a forked trunk. */
function Tree({ x, y = GROUND + 6, s = 1 }: { x: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-6 0 -4-50-34-82M4-46 34-84M-6 0h13L4-60" fill="#6b4530" stroke="#6b4530" strokeWidth="6" strokeLinecap="round" />
      <path d="M-128-84q-10-26 18-34 6-30 40-30 18-26 52-20 28-20 58 2 34-6 46 22 34 2 34 34 14 22-14 32z" fill={fill('tree-3')} />
      <path d="M-122-94q-6-20 18-26 6-26 36-28 20-22 50-16 28-16 54 2 32-4 42 22 30 2 30 28 6 12-4 20-50-20-112-14-66-6-114 12z" fill={fill('tree')} />
      <path d="M-66-144q22-18 48-14 28-14 52 2 26-2 36 14-34-10-70-4-36-6-66 2z" fill={fill('tree-2')} />
      <path d="M-84-112l10-5M-50-122l11-4M-12-116l11-3M26-124l11 2M58-114l10 4M-30-138l10-2M8-142l11 1M44-138l9 3M82-112l8 4" stroke={fill('tree-3')} strokeWidth="2.500" strokeLinecap="round" />
    </g>
  );
}
const Lamp = ({ x }: { x: number }) => <g><circle cx={x} cy={GROUND - 92} r="46" fill="#ffb86a" style={{ opacity: fill('lamp') }} /><path d={`M${x} ${GROUND + 8}v-96`} stroke={ink} strokeWidth="4" /><circle cx={x} cy={GROUND - 92} r="8" fill="#ffd6a8" /></g>;

function Bus({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${GROUND - 118})`}>
      <path d="M0 22A20 20 0 0 1 20 2H270a26 26 0 0 1 26 24l6 62v34H0z" fill={fill('bus')} />
      <path d="M0 84h301l1 18H0z" fill={orange} /><path d="M0 78h300v3H0z" fill={rust} />
      {[14, 70, 126, 182].map((w) => <rect key={w} x={w} y="20" width="48" height="44" rx="5" fill={ink} />)}
      <path d="M242 20h30a10 10 0 0 1 10 9l5 43h-45z" fill={ink} /><path d="M20 24h14L22 50zM76 24h14L78 50zM250 24h12l-10 26z" fill="#fff" opacity=".14" />
      {[62, 236].map((c) => <g key={c}><circle cx={c} cy="122" r="21" fill={ink} /><circle cx={c} cy="122" r="9" fill="#a8a29e" /></g>)}
      <rect x="292" y="104" width="10" height="9" rx="2" fill="#ffd6a8" />
    </g>
  );
}

interface PersonProps { x: number; top: string; skin: string; scarf?: string; flip?: boolean; carries?: ThingName; standing?: boolean }
function Person({ x, top, skin, scarf, flip, carries, standing }: PersonProps) {
  const hair = '#1c1917';
  return (
    <g transform={`translate(${x} ${GROUND + 30}) scale(${flip ? -1.45 : 1.45} 1.45)`} strokeLinecap="round">
      <path d={standing ? 'M-4 0v-26M4 0v-26' : 'M-9 0l7-26M9-1 2-26'} stroke={ink} strokeWidth="7" />
      <path d="M-10-26v-20a10 10 0 0 1 20 0v20z" fill={top} />
      {scarf ? <path d="M-9-66a9 10 0 0 1 18 0v14q-9 7-18 0z" fill={scarf} /> : <path d="M-8.500-64a8.500 9.500 0 0 1 17 0v3h-17z" fill={hair} />}
      <circle cx="1.500" cy="-61" r="6.800" fill={skin} />
      {!scarf && <path d="M-7.500-63q7-7 16-1-1-8-8-8-8 0-8 9z" fill={hair} />}
      {carries && <svg x="8" y="-52" width="32" height="32" viewBox="0 0 100 100" overflow="visible" style={artOnCream}><Thing name={carries} /></svg>}
      <path d={carries ? 'M-2-42l8 12 9-3' : 'M-2-42l-5 17'} stroke={top} strokeWidth="6" fill="none" />
      <circle cx={carries ? 16 : -7} cy={carries ? -33 : -24} r="3" fill={skin} />
    </g>
  );
}

/** The lending shelf: a stall where students keep things for each other. */
function Stall({ x }: { x: number }) {
  const shelf = (y: number, items: ThingName[]) => (
    <g>{items.map((name, i) => <svg key={name} x={14 + i * 48} y={y - 39} width="42" height="42" viewBox="0 0 100 100" overflow="visible"><Thing name={name} /></svg>)}<rect x="4" y={y} width="206" height="6" fill="#a65f33" /></g>
  );
  return (
    <g transform={`translate(${x} ${GROUND + 24}) scale(1.3)`} style={artOnCream}>
      <ellipse cx="107" cy="0" rx="180" ry="22" fill="#ffb86a" style={{ opacity: fill('lamp') }} />
      <rect y="-154" width="214" height="154" fill="#ffedd4" />
      <path d="M0-154V2M214-154V2" stroke="#6b4530" strokeWidth="9" />
      {shelf(-88, ['camera', 'guitar', 'calculator', 'books'])}
      {shelf(-32, ['drill', 'cricket', 'mixer', 'headphones'])}
      <rect x="4" y="-26" width="206" height="26" fill={slate} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-14 + i * 30.25}-192h30.250v42a15.120 15.120 0 0 1-30.250 0z`} fill={i % 2 ? cream : orange} />)}
      <rect x="-18" y="-198" width="250" height="10" rx="4" fill={rust} />
    </g>
  );
}
const Cloud = ({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path className="cloud" style={{ animationDelay: `${delay}s`, opacity: fill('cloud') }} d="M12 34a14 14 0 0 1 4-27 22 22 0 0 1 42-3 17 17 0 0 1 29 9 11 11 0 0 1-1 21z" fill="#fff" /></g>;

const stars = [[520, 60], [610, 140], [700, 40], [790, 100], [880, 50], [960, 150], [1050, 30], [1130, 90], [1210, 40], [1330, 60], [1400, 30], [300, 90], [180, 50], [420, 170], [80, 140]] as const;
const low: Face = { top: [478, 548], base: [470, 546], y: 430 };
const side: Face = { top: [552, 640], base: [546, 634], y: 345 };
const main: Face = { top: [892, 1032], base: [890, 1036], y: 232 };
const step: Face = { top: [1038, 1104], base: [1040, 1110], y: 318 };
const link: Face = { top: [1106, 1180], base: [1112, 1192], y: 338 };
const middle: Face = { top: [1214, 1284], base: [1232, 1304], y: 258 };
const near: Face = { top: [1348, 1500], base: [1380, 1560], y: 118, slope: -20 };
/** Lower wings on the left, which the hero text covers. */
const wings: Face[] = [{ top: [8, 116], base: [0, 114], y: 530 }, { top: [122, 262], base: [116, 262], y: 480 }, { top: [316, 474], base: [314, 468], y: 500 }];

function Campus({ clear }: { clear?: boolean }) {
  const brick = useId(), halo = useId();
  return (
    <>
      <defs><pattern id={brick} width="8" height="9" patternUnits="userSpaceOnUse"><path d="M1 2h4M5 6.500h3M0 6.500h1" stroke={fill('brick-2')} strokeWidth="1.600" opacity=".7" /></pattern><radialGradient id={halo}><stop stopColor="#ff4d0d" stopOpacity=".55" /><stop offset="1" stopColor="#ff4d0d" stopOpacity="0" /></radialGradient></defs>
      {stars.map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.800" fill="#fde9c8" style={{ opacity: fill('star') }} />)}
      <Cloud x={500} y={250} s={1.3} /><Cloud x={930} y={120} s={1.2} delay={-6} /><Cloud x={1130} y={190} s={1} delay={-10} /><Cloud x={180} y={210} s={1.5} delay={-3} />
      {wings.map((face, i) => <g key={face.y}><Roof face={face} /><Floors face={face} floors={6} seed={i * 3 + 2} /></g>)}
      <Brick face={{ top: [264, 314], base: [264, 314], y: 440 }} pattern={brick} />
      <Roof face={low} /><Floors face={low} floors={7} seed={4} />
      <Roof face={side} /><Floors face={side} floors={9} seed={1} />
      <Roof face={{ ...tower, y: tower.y - 2 }} /><Floors face={tower} floors={10} from={0.23} seed={3} /><SignWall />
      <Brick face={{ top: [848, 888], base: [846, 888], y: 142, slope: 8 }} pattern={brick} />
      <Roof face={link} hut={0.6} /><Floors face={link} floors={9} seed={6} />
      <Roof face={step} line /><Floors face={step} floors={9} seed={2} />
      <Roof face={main} line /><Floors face={main} floors={11} seed={8} />
      <Brick face={{ top: [1178, 1216], base: [1194, 1234], y: 306, slope: -30 }} pattern={brick} />
      <Roof face={middle} hut={0.4} line /><Floors face={middle} floors={11} seed={5} />
      <Brick face={{ top: [1284, 1346], base: [1306, 1380], y: 104, slope: 4 }} pattern={brick} />
      <Roof face={near} line /><Floors face={near} floors={13} seed={7} />
      <rect y={GROUND - 26} width="1440" height="150" fill={fill('ground')} />
      <Tree x={90} s={1.05} /><Tree x={330} s={0.85} /><Tree x={560} s={1.1} /><Tree x={800} s={0.9} /><Tree x={1040} s={1.15} />
      <path d={`M0 ${GROUND - 40}h1440M0 ${GROUND - 14}h1440${Array.from({ length: 80 }, (_, i) => `M${i * 18 + 6} ${GROUND - 46}v44`).join('')}`} stroke={fill('fence')} strokeWidth="2.500" />
      <path d={`M0 ${GROUND + 34}h1440v80H0z`} fill={fill('road')} />
      <Lamp x={480} /><Lamp x={775} />
      <Bus x={1128} />
      <g className={clear ? 'lg:hidden' : undefined}><Stall x={820} /></g>
      <Tree x={1420} y={GROUND + 60} s={0.9} />
      <rect width="1440" height="900" style={{ opacity: fill('shade') }} fill="#0c0a09" />
      <Letters halo={halo} />
      <Person x={120} top={orange} skin="#a9703f" carries="guitar" />
      <Person x={350} top={slate} skin="#c98d5b" scarf="#ffedd4" flip />
      <Person x={610} top="#ffedd4" skin="#8a5630" carries="box" />
      <Person x={742} top={slate} skin="#a9703f" flip standing />
      <Person x={1126} top={rust} skin="#c98d5b" scarf="#ffb86a" flip carries="camera" standing />
      <Person x={1290} top={orange} skin="#8a5630" carries="calculator" />
    </>
  );
}

const views = {
  hero: { viewBox: '0 0 1440 900', align: 'xMaxYMax' },
  banner: { viewBox: '0 112 1440 740', align: 'xMaxYMax' },
  footer: { viewBox: '0 440 1440 430', align: 'xMidYMax' },
  gate: { viewBox: '590 100 850 770', align: 'xMinYMid' },
};
/** Sky and campus. The banner shows the whole campus on its right side.
    At the gate the stall steps aside on wide screens, where the student card hangs. Fills its positioned parent. The hero fades into the page where the text stands. */
export function Scene({ className, variant = 'hero' }: { className?: string; variant?: keyof typeof views }) {
  const { viewBox, align } = views[variant];
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', variant !== 'hero' && 'bg-(image:--scene-sky)', className)}>
      <svg viewBox={viewBox} preserveAspectRatio={`${align} slice`} className={cn('absolute right-0 bottom-0 w-full', variant === 'hero' ? 'h-[27rem] bg-(image:--scene-sky) sm:h-full' : 'h-full', variant === 'banner' && 'sm:w-auto')}><Campus clear={variant === 'gate'} /></svg>
      {variant === 'hero' && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-[27rem] bg-linear-to-b from-bg to-transparent to-45% sm:h-full sm:bg-linear-to-r sm:from-bg sm:from-8% sm:via-bg/80 sm:via-33% sm:to-58%" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-bg to-transparent sm:h-44" />
        </>
      )}
    </div>
  );
}
