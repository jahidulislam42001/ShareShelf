import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { Thing, type ThingName } from './ItemArt';
import { barsPath, fill, floorPlan, GROUND, place, quad, railPath, type Face, type FloorsProps } from './sceneGeometry';
import { Lamp, Lights, People, Sky, Tree } from './SceneLife';

/* The UIU campus with a lending shelf in front of it: by day in the light theme, by night in the dark one.
   The drawing is 1440 by 900 with the ground at y = 790. The --scene-* colours are in styles/index.css. */
const orange = '#f54a00', rust = '#9f2d00', ink = '#292524', cream = '#fff7ed', slate = '#45556c';
const artOnCream = { '--art-body': '#44403b', '--art-accent': orange, '--art-light': '#fffaf5', '--art-soft': '#b8a998' } as CSSProperties;

/** Open floors between pale slabs: windows, plain panels, and balconies that shift from floor to floor. */
function Floors(props: FloorsProps) {
  const { face, from = 0 } = props, at = place(face), edge = 6 / (face.top[1] - face.top[0]);
  return (
    <g>
      <path d={quad(at, 0, 1, from, 1)} fill={fill('recess')} />
      {floorPlan(props).map((f) => {
        const { key, t, slab, start, end, top, bottom } = f;
        return (
          <g key={key}>
            {key % 3 !== 0 && <path d={key % 2 ? quad(at, end, 1, top, bottom) : quad(at, 0, start, top, bottom)} fill={fill('plain')} />}
            <path d={quad(at, start, end, top, bottom)} fill={fill('glass')} />
            <path d={quad(at, start + (end - start) * 0.4, start + (end - start) * (key % 4 ? 0.62 : 0.8), top, bottom)} fill={fill('curtain')} />
            <path d={barsPath(at, f)} stroke={fill('frame')} strokeWidth="1.2" opacity=".55" fill="none" />
            {f.hasRail && <path d={railPath(at, f)} fill={fill('rail')} />}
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
      {line && <path d={`M${l} ${y - 22}L${r + 4} ${y - 22 + slope}`} stroke={fill('line')} strokeWidth="1.8" />}
      <path d={`M${l - 5} ${y - 7}L${r + 5} ${y - 7 + slope}v9L${l - 5} ${y + 2}z`} fill={fill('slab')} />
    </g>
  );
}
function Brick({ face, pattern }: { face: Face; pattern: string }) {
  const at = place(face);
  return (
    <g>
      <path d={quad(at, 0, 1, 0, 1)} fill={fill('brick')} /><path d={quad(at, 0, 1, 0, 1)} fill={`url(#${pattern})`} />
      <path d={Array.from({ length: 7 }, (_, i) => `M${at(0, (i + 1) / 8)}L${at(1, (i + 1) / 8)}`).join('')} stroke={fill('slab')} strokeWidth="1.5" opacity=".55" />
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
      <ellipse cx="749" cy="218" rx="160" ry="96" fill={`url(#${halo})`} className="glow" style={{ '--full': fill('sign-glow'), '--t': '6s' } as CSSProperties} />
      <path d={letters} stroke={fill('sign-edge')} strokeWidth="15" /><path d={letters} stroke={fill('sign')} strokeWidth="9" />
    </g>
  );
}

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
const low: Face = { top: [478, 548], base: [470, 546], y: 430 };
const side: Face = { top: [552, 640], base: [546, 634], y: 345 };
const main: Face = { top: [892, 1032], base: [890, 1036], y: 232 };
const step: Face = { top: [1038, 1104], base: [1040, 1110], y: 318 };
const link: Face = { top: [1106, 1180], base: [1112, 1192], y: 338 };
const middle: Face = { top: [1214, 1284], base: [1232, 1304], y: 258 };
const near: Face = { top: [1348, 1500], base: [1380, 1560], y: 118, slope: -20 };
/** Lower wings on the left, which the hero text covers. */
const wings: Face[] = [{ top: [8, 116], base: [0, 114], y: 530 }, { top: [122, 262], base: [116, 262], y: 480 }, { top: [316, 474], base: [314, 468], y: 500 }];

const [wingA, wingB, wingC] = wings.map((face, i): FloorsProps => ({ face, floors: 6, seed: i * 3 + 2 }));
/** Every face with windows, from back to front. */
const glazed = {
  low: { face: low, floors: 7, seed: 4 }, side: { face: side, floors: 9, seed: 1 }, tower: { face: tower, floors: 10, from: 0.23, seed: 3 },
  link: { face: link, floors: 9, seed: 6 }, step: { face: step, floors: 9, seed: 2 }, main: { face: main, floors: 11, seed: 8 },
  middle: { face: middle, floors: 11, seed: 5 }, near: { face: near, floors: 13, seed: 7 },
} satisfies Record<string, FloorsProps>;
const withWindows: FloorsProps[] = [...[wingA, wingB, wingC].filter((w) => w !== undefined), ...Object.values(glazed)];

/** The part that never moves. It has a layer of its own, so the moving parts don't redraw it. */
function Buildings() {
  const brick = useId();
  return (
    <>
      <defs><pattern id={brick} width="8" height="9" patternUnits="userSpaceOnUse"><path d="M1 2h4M5 6.5h3M0 6.5h1" stroke={fill('brick-2')} strokeWidth="1.6" opacity=".7" /></pattern></defs>
      {[wingA, wingB, wingC].map((w) => w && <g key={w.seed}><Roof face={w.face} /><Floors {...w} /></g>)}
      <Brick face={{ top: [264, 314], base: [264, 314], y: 440 }} pattern={brick} />
      <Roof face={low} /><Floors {...glazed.low} />
      <Roof face={side} /><Floors {...glazed.side} />
      <Roof face={{ ...tower, y: tower.y - 2 }} /><Floors {...glazed.tower} /><SignWall />
      <Brick face={{ top: [848, 888], base: [846, 888], y: 142, slope: 8 }} pattern={brick} />
      <Roof face={link} hut={0.6} /><Floors {...glazed.link} />
      <Roof face={step} line /><Floors {...glazed.step} />
      <Roof face={main} line /><Floors {...glazed.main} />
      <Brick face={{ top: [1178, 1216], base: [1194, 1234], y: 306, slope: -30 }} pattern={brick} />
      <Roof face={middle} hut={0.4} line /><Floors {...glazed.middle} />
      <Brick face={{ top: [1284, 1346], base: [1306, 1380], y: 104, slope: 4 }} pattern={brick} />
      <Roof face={near} line /><Floors {...glazed.near} />
    </>
  );
}

function Foreground({ clear }: { clear?: boolean }) {
  const halo = useId();
  return (
    <>
      <defs><radialGradient id={halo}><stop stopColor="#ff4d0d" stopOpacity=".55" /><stop offset="1" stopColor="#ff4d0d" stopOpacity="0" /></radialGradient></defs>
      {withWindows.map((w) => <Lights key={`${w.face.y}-${w.seed}`} {...w} />)}
      <rect y={GROUND - 26} width="1440" height="150" fill={fill('ground')} />
      <Tree x={90} s={1.05} /><Tree x={330} s={0.85} /><Tree x={560} s={1.1} /><Tree x={800} s={0.9} /><Tree x={1040} s={1.15} />
      <path d={`M0 ${GROUND - 40}h1440M0 ${GROUND - 14}h1440${Array.from({ length: 80 }, (_, i) => `M${i * 18 + 6} ${GROUND - 46}v44`).join('')}`} stroke={fill('fence')} strokeWidth="2.5" />
      <path d={`M0 ${GROUND + 34}h1440v80H0z`} fill={fill('road')} />
      <Lamp x={480} /><Lamp x={775} />
      <Bus x={1128} />
      <g className={clear ? 'lg:hidden' : undefined}><Stall x={820} /></g>
      <Tree x={1420} y={GROUND + 60} s={0.9} />
      <rect width="1440" height="900" style={{ opacity: fill('shade') }} fill="#0c0a09" />
      <Letters halo={halo} />
      <People />
    </>
  );
}

const views = {
  hero: { viewBox: '0 0 1440 900', align: 'xMaxYMax' },
  banner: { viewBox: '0 112 1440 740', align: 'xMaxYMax' },
  footer: { viewBox: '0 440 1440 430', align: 'xMidYMax' },
  gate: { viewBox: '575 107 865 770', align: 'xMinYMid' },
};
/** Sky and campus. The banner shows the whole campus on its right side.
    At the gate the stall steps aside on wide screens, where the student card hangs. Fills its positioned parent. The hero fades into the page where the text stands. */
export function Scene({ className, variant = 'hero' }: { className?: string; variant?: keyof typeof views }) {
  const { viewBox, align } = views[variant], box = useRef<HTMLDivElement>(null);
  // Nothing moves while the scene is off the screen.
  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => el.classList.toggle('is-still', !e.isIntersecting)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const layer = (children: ReactNode, sky?: boolean) => (
    <svg viewBox={viewBox} preserveAspectRatio={`${align} slice`} className={cn('absolute right-0 bottom-0 w-full will-change-transform', variant === 'hero' ? 'h-[27rem] sm:h-full' : 'h-full', variant === 'hero' && sky && 'bg-(image:--scene-sky)', variant === 'banner' && 'sm:w-auto', variant === 'gate' && 'max-lg:h-auto')}>{children}</svg>
  );
  return (
    <div ref={box} aria-hidden className={cn('scene pointer-events-none absolute inset-0 overflow-hidden', variant !== 'hero' && 'bg-(image:--scene-sky)', className)}>
      {layer(<Sky />, true)}{layer(<Buildings />)}{layer(<Foreground clear={variant === 'gate'} />)}
      {variant === 'hero' && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-[27rem] bg-linear-to-b from-bg to-transparent to-45% sm:h-full sm:bg-linear-to-r sm:from-bg sm:from-8% sm:via-bg/80 sm:via-33% sm:to-58%" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-bg to-transparent sm:h-44" />
        </>
      )}
    </div>
  );
}
