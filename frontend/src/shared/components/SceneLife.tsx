import type { CSSProperties } from 'react';
import { Thing, type ThingName } from './ItemArt';
import { barsPath, fill, floorPlan, GROUND, place, quad, type FloorsProps } from './sceneGeometry';

/* The parts of the campus that move. The movements themselves are in styles/index.css, under "Campus scene". */
const orange = '#f54a00', rust = '#9f2d00', ink = '#292524', slate = '#45556c', cream = '#ffedd4', hair = '#1c1917';
const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;
/** Spreads durations and delays so that neighbours never move together. The delay is negative: the movement is already under way. */
const pace = (seed: number, shortest: number, longest: number) => {
  const mix = (n: number) => (Math.abs(Math.sin(n * 12.9898) * 43758.5453)) % 1, t = shortest + (longest - shortest) * mix(seed + 1);
  return { '--t': `${t.toFixed(1)}s`, '--d': `${(-t * mix(seed + 7.3)).toFixed(1)}s` } as const;
};

/** Lights behind some of the windows, which brighten and dim one by one. */
export function Lights(props: FloorsProps) {
  const at = place(props.face);
  return floorPlan(props).map((f, r) => {
    if (f.key % 5 > 2) return null;
    const first = f.key % 2 ? 0 : Math.floor(f.panes / 2), last = Math.min(f.panes, first + 1 + (f.key % 3)), u = (c: number) => f.start + ((f.end - f.start) * c) / f.panes;
    return (
      <g key={f.key} className="light" style={vars({ ...pace(f.key + props.face.y + r, 6, 14), '--low': f.key % 4 ? 0.12 : 0.45 })}>
        <path d={quad(at, u(first), u(last), f.top + f.slab * 0.5, f.bottom)} fill={fill('lit')} />
        <path d={barsPath(at, f, first, last)} stroke={fill('frame')} strokeWidth="1.2" opacity=".45" fill="none" />
        {f.hasRail && f.rail < u(last) && f.rail + 0.42 > u(first) && <path d={quad(at, Math.max(f.rail, u(first)), Math.min(f.rail + 0.42, u(last)), f.bottom - f.step * 0.36, f.bottom)} fill={fill('rail')} />}
      </g>
    );
  });
}

/** Leaves around the edge of the crown: where, and which way they point. */
const leaves = [[-126, -92, 200], [-122, -114, 220], [-104, -124, 240], [-82, -142, 250], [-56, -152, 250], [-26, -168, 262], [8, -174, 275], [40, -168, 285], [70, -160, 295], [92, -146, 310], [116, -124, 325], [132, -104, 345], [126, -88, 10], [-40, -128, 215], [22, -140, 300], [66, -128, 320], [-76, -110, 200], [96, -106, 340]] as const;
const leaf = 'M0 0q5-7 14 0-9 7-14 0z';
/** A broad crown with a shaded underside, on a forked trunk. The crown sways, its leaves shake, and now and then one falls. */
export function Tree({ x, y = GROUND + 6, s = 1 }: { x: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-6 0 -4-50-34-82M4-46 34-84M-6 0h13L4-60" fill="#6b4530" stroke="#6b4530" strokeWidth="6" strokeLinecap="round" />
      <path className="leaf-fall" style={vars({ ...pace(x, 13, 19), '--x': `${x % 60}px` })} d={leaf} fill={fill('tree-2')} />
      <g className="sway" style={vars(pace(x, 5, 7.5))}>
        {leaves.slice(0, 13).map(([lx, ly, turn], i) => <g key={i} transform={`translate(${lx} ${ly}) rotate(${turn}) scale(1.25)`}><path className="leaf" style={vars(pace(x + i, 1.8, 3.4))} d={leaf} fill={fill(i % 2 ? 'tree' : 'tree-3')} /></g>)}
        <path d="M-128-84q-10-26 18-34 6-30 40-30 18-26 52-20 28-20 58 2 34-6 46 22 34 2 34 34 14 22-14 32z" fill={fill('tree-3')} />
        <path d="M-122-94q-6-20 18-26 6-26 36-28 20-22 50-16 28-16 54 2 32-4 42 22 30 2 30 28 6 12-4 20-50-20-112-14-66-6-114 12z" fill={fill('tree')} />
        <g className="sway" style={vars(pace(x + 3, 4, 6))}>
          <path d="M-66-144q22-18 48-14 28-14 52 2 26-2 36 14-34-10-70-4-36-6-66 2z" fill={fill('tree-2')} />
          <path d="M-84-112l10-5M-50-122l11-4M-12-116l11-3M26-124l11 2M58-114l10 4M-30-138l10-2M8-142l11 1M44-138l9 3M82-112l8 4" stroke={fill('tree-3')} strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {leaves.slice(13).map(([lx, ly, turn], i) => <g key={i} transform={`translate(${lx} ${ly}) rotate(${turn}) scale(1.1)`}><path className="leaf" style={vars(pace(x + i + 20, 1.8, 3.4))} d={leaf} fill={fill('tree-2')} /></g>)}
      </g>
    </g>
  );
}

export const Lamp = ({ x }: { x: number }) => <g><circle className="glow" cx={x} cy={GROUND - 92} r="46" fill="#ffb86a" style={vars({ ...pace(x, 4, 7), '--full': fill('lamp') })} /><path d={`M${x} ${GROUND + 8}v-96`} stroke={ink} strokeWidth="4" /><circle cx={x} cy={GROUND - 92} r="8" fill="#ffd6a8" /></g>;

interface Look { top: string; skin: string; scarf?: string; carries?: ThingName }
const artOnCream = vars({ '--art-body': '#44403b', '--art-accent': orange, '--art-light': '#fffaf5', '--art-soft': '#b8a998' });

function Leg({ far }: { far?: boolean }) {
  return (
    <g transform="translate(0 -26)">
      <g className={far ? 'leg far' : 'leg'}>
        <path d="M0 0v13" stroke={fill(far ? 'leg-2' : 'leg')} strokeWidth="7" />
        <g transform="translate(0 13)"><path className="shin" d="M0 0v12.5M0 12.5h3.5" stroke={fill(far ? 'leg-2' : 'leg')} strokeWidth="6" fill="none" /></g>
      </g>
    </g>
  );
}
function Arm({ top, skin, far }: { top: string; skin: string; far?: boolean }) {
  return <g transform="translate(0 -43)"><g className={far ? 'arm far' : 'arm'}><path d="M0 0l-1 9 4 8" stroke={top} strokeWidth="5.5" fill="none" /><circle cx="3.5" cy="19" r="3" fill={skin} /></g></g>;
}
/** A person facing right, standing on 0,0. Their legs and arms move when `walking`. */
function Person({ top, skin, scarf, carries, walking }: Look & { walking?: boolean }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {walking ? <Arm top={top} skin={skin} far /> : null}
      {walking ? <><Leg far /><Leg /></> : <path d="M-4 0v-26M4 0v-26" stroke={fill('leg')} strokeWidth="7" />}
      <path d="M-10-26v-20a10 10 0 0 1 20 0v20z" fill={top} />
      <g className={walking ? undefined : 'look'} style={vars(pace(top.length + skin.charCodeAt(2), 5, 8))}>
        {scarf ? <path d="M-9-66a9 10 0 0 1 18 0v14q-9 7-18 0z" fill={scarf} /> : <path d="M-8.5-64a8.5 9.5 0 0 1 17 0v3h-17z" fill={hair} />}
        <circle cx="1.5" cy="-61" r="6.8" fill={skin} />
        {!scarf && <path d="M-7.5-63q7-7 16-1-1-8-8-8-8 0-8 9z" fill={hair} />}
      </g>
      {carries && <svg x="8" y="-52" width="32" height="32" viewBox="0 0 100 100" overflow="visible" style={artOnCream}><Thing name={carries} /></svg>}
      {walking && !carries ? <Arm top={top} skin={skin} /> : <><path d={carries ? 'M-2-42l8 12 9-3' : 'M-2-42l-5 17'} stroke={top} strokeWidth="6" fill="none" /><circle cx={carries ? 16 : -7} cy={carries ? -33 : -24} r="3" fill={skin} /></>}
    </g>
  );
}

const SIZE = 1.45, OUT = 90;
/** Each pair of steps covers the ground the feet cover, so nobody slides. */
const PER_CYCLE = 4 * 26 * Math.sin((22 * Math.PI) / 180) * SIZE;
interface WalkerProps extends Look { /** Where they are when the page opens. */ x: number; left?: boolean; /** Seconds for a pair of steps. */ gait?: number; lane?: number }
function Walker({ x, left, gait = 1.5, lane = 0, ...look }: WalkerProps) {
  const way = 1440 + 2 * OUT, time = (way / PER_CYCLE) * gait, done = (left ? 1440 + OUT - x : x + OUT) / way;
  return (
    <g className="walker" style={vars({ '--from': `${left ? 1440 + OUT : -OUT}px`, '--to': `${left ? -OUT : 1440 + OUT}px`, '--rest': `${x}px`, '--t': `${time.toFixed(1)}s`, '--d': `${(-time * done).toFixed(1)}s`, '--gait': `${gait}s`, '--phase': `${(-gait * ((x * 0.37) % 1)).toFixed(2)}s` })}>
      <g transform={`translate(0 ${GROUND + 30 + lane}) scale(${left ? -SIZE : SIZE} ${SIZE})`}><g className="bob"><Person {...look} walking /></g></g>
    </g>
  );
}
/** Students crossing the campus, some in pairs, and two who stand and talk by the shelf. */
export function People() {
  return (
    <>
      <Walker x={350} left gait={1.6} lane={-6} top={slate} skin="#c98d5b" scarf={cream} />
      <Walker x={1210} left gait={1.45} lane={-6} top={cream} skin="#a9703f" carries="books" />
      <Walker x={905} gait={1.7} lane={-4} top={rust} skin="#8a5630" />
      <Walker x={962} gait={1.7} lane={-2} top={slate} skin="#c98d5b" scarf="#ffb86a" />
      <g transform={`translate(742 ${GROUND + 30}) scale(${-SIZE} ${SIZE})`}><Person top={slate} skin="#a9703f" /></g>
      <g transform={`translate(1126 ${GROUND + 30}) scale(${-SIZE} ${SIZE})`}><Person top={rust} skin="#c98d5b" scarf="#ffb86a" carries="camera" /></g>
      <Walker x={120} gait={1.5} lane={1} top={orange} skin="#a9703f" carries="guitar" />
      <Walker x={610} gait={1.55} lane={1} top={cream} skin="#8a5630" carries="box" />
      <Walker x={1330} left gait={1.65} lane={2} top={orange} skin="#8a5630" carries="calculator" />
      <Walker x={480} left gait={1.4} lane={3} top="#5c9a45" skin="#a9703f" />
    </>
  );
}

const Cloud = ({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path className="cloud" style={{ animationDelay: `${delay}s`, opacity: fill('cloud') }} d="M12 34a14 14 0 0 1 4-27 22 22 0 0 1 42-3 17 17 0 0 1 29 9 11 11 0 0 1-1 21z" fill="#fff" /></g>;
const stars = [[520, 60], [610, 140], [700, 40], [790, 100], [880, 50], [960, 150], [1050, 30], [1130, 90], [1210, 40], [1330, 60], [1400, 30], [300, 90], [180, 50], [420, 170], [80, 140]] as const;
/** Behind the buildings: stars that twinkle by night, birds that cross by day, and clouds that drift. */
export function Sky() {
  return (
    <>
      {stars.map(([x, y]) => <circle key={x} className="glow" cx={x} cy={y} r="1.8" fill="#fde9c8" style={vars({ ...pace(x, 3, 7), '--full': fill('star') })} />)}
      <Cloud x={500} y={250} s={1.3} /><Cloud x={930} y={120} s={1.2} delay={-6} /><Cloud x={1130} y={190} s={1} delay={-10} /><Cloud x={180} y={210} s={1.5} delay={-3} />
      <g className="birds dark:hidden">
        {[[0, 0, 1], [38, 16, 0.8], [70, -6, 0.7]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${(y ?? 0) + 190}) scale(${s})`}><path className="bird" style={vars({ '--d': `${-(x ?? 0) / 100}s` })} d="M0 0q8-9 14 0 6-9 14 0" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" opacity=".6" /></g>)}
      </g>
    </>
  );
}
