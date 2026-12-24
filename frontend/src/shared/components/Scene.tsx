import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { Thing, type ThingName } from './ItemArt';

/* A neighbourhood street in the site's navy, cream and gold: by day in the light theme, by night in the dark one.
   The --scene-* colours are in styles/index.css. The ground line is y = 360. */
const GROUND = 360;
const cream = 'var(--scene-wall)', slate = '#33427a', gold = '#f59e0b', rust = '#b45309', ink = '#121a38';
const artOnCream = { '--art-body': '#1b2547', '--art-accent': '#e08a0b', '--art-light': '#fffaf0', '--art-soft': '#a8926a' } as CSSProperties;

function Building({ x, w, floors, wall = cream, roof = rust, flat }: { x: number; w: number; floors: number; wall?: string; roof?: string; flat?: boolean }) {
  const h = floors * 34 + 30, top = GROUND - h, cols = Math.floor((w - 12) / 26), gap = (w - cols * 14) / (cols + 1);
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={wall} />
      <rect x={x + w - 9} y={top} width="9" height={h} fill="#0a1024" opacity=".1" />
      {flat ? <rect x={x - 5} y={top - 8} width={w + 10} height="9" rx="2" fill={roof} /> : <path d={`M${x - 9} ${top + 1} ${x + w / 2} ${top - w * 0.34}l${w / 2 + 9} ${w * 0.34 + 1}z`} fill={roof} />}
      {Array.from({ length: floors * cols }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols), lit = (i * 7 + r * 5 + x) % 3 !== 0;
        return <rect key={i} x={x + gap + c * (14 + gap)} y={top + 14 + r * 34} width="14" height="19" rx="1.5" fill={lit ? 'var(--scene-window)' : wall === cream ? '#8792bd' : '#212c5a'} />;
      })}
      <rect x={x + w / 2 - 8} y={GROUND - 26} width="16" height="26" rx="2" fill={wall === cream ? slate : rust} />
    </g>
  );
}
const Tree = ({ x, s = 1, tone = 'var(--scene-tree)' }: { x: number; s?: number; tone?: string }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}><path d="M-3 0v-34h6V0z" fill="#6b3b12" /><circle cy="-50" r="22" fill={tone} /><circle cx="-14" cy="-38" r="14" fill={tone} /><circle cx="15" cy="-40" r="15" fill={tone} /><circle cx="-6" cy="-57" r="9" fill="#fff" opacity=".09" /></g>
);
const Lamp = ({ x }: { x: number }) => <g><circle cx={x} cy={GROUND - 66} r="26" fill={gold} style={{ opacity: 'var(--scene-lamp)' }} /><path d={`M${x} ${GROUND}v-62`} stroke={ink} strokeWidth="3" /><circle cx={x} cy={GROUND - 66} r="6" fill="#fde68a" /></g>;

interface PersonProps { x: number; top: string; skin: string; hair?: string; scarf?: string; flip?: boolean; carries?: ThingName; standing?: boolean }
function Person({ x, top, skin, hair = '#1a1325', scarf, flip, carries, standing }: PersonProps) {
  return (
    <g transform={`translate(${x} ${GROUND + 12}) scale(${flip ? -1 : 1} 1)`} strokeLinecap="round">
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

/** The community shelf: a street stall where neighbours keep things to lend. */
function Stall({ x }: { x: number }) {
  const shelf = (y: number, items: ThingName[]) => (
    <g>{items.map((name, i) => <svg key={name} x={x + 14 + i * 48} y={y - 39} width="42" height="42" viewBox="0 0 100 100" overflow="visible"><Thing name={name} /></svg>)}<rect x={x + 4} y={y} width="206" height="6" fill="#8a4b12" /></g>
  );
  return (
    <g style={artOnCream}>
      <ellipse cx={x + 107} cy={GROUND + 4} rx="180" ry="26" fill={gold} style={{ opacity: 'var(--scene-lamp)' }} />
      <rect x={x} y={GROUND - 154} width="214" height="160" fill="#fff6e0" />
      <path d={`M${x} ${GROUND - 154}v162M${x + 214} ${GROUND - 154}v162`} stroke="#6b3b12" strokeWidth="9" />
      {shelf(GROUND - 88, ['camera', 'guitar', 'calculator', 'books'])}
      {shelf(GROUND - 32, ['drill', 'cricket', 'mixer', 'plant'])}
      <rect x={x + 4} y={GROUND - 26} width="206" height="32" fill={slate} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${x - 14 + i * 30.250} ${GROUND - 192}h30.250v42a15.120 15.120 0 0 1-30.250 0z`} fill={i % 2 ? cream : gold} />)}
      <rect x={x - 18} y={GROUND - 198} width="250" height="10" rx="4" fill={rust} />
    </g>
  );
}
const Cloud = ({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path className="cloud" style={{ animationDelay: `${delay}s`, opacity: 'var(--scene-cloud)' }} d="M12 34a14 14 0 0 1 4-27 22 22 0 0 1 42-3 17 17 0 0 1 29 9 11 11 0 0 1-1 21z" fill="#fff" /></g>;

function Street({ children }: { children?: ReactNode }) {
  return (
    <>
      <g fill="var(--scene-far)">{[[0, 60, 150], [80, 46, 205], [150, 70, 120], [330, 54, 230], [400, 80, 160], [610, 60, 190], [690, 50, 260], [960, 70, 215], [1050, 46, 270], [1110, 84, 170], [1290, 60, 240], [1365, 80, 180]].map(([x = 0, w = 0, h = 0]) => <rect key={x} x={x} y={GROUND - h} width={w} height={h} />)}</g>
      <Building x={26} w={104} floors={3} />
      <Building x={150} w={86} floors={5} wall={slate} roof={ink} flat />
      <Building x={262} w={120} floors={4} roof={rust} flat />
      <Building x={408} w={92} floors={2} />
      <Building x={870} w={112} floors={3} />
      <Building x={1004} w={92} floors={6} wall={slate} roof={ink} flat />
      <Building x={1122} w={130} floors={4} roof={rust} flat />
      <Building x={1284} w={104} floors={2} />
      <rect y={GROUND} width="1440" height="80" fill="var(--c-ground)" />
      <path d={`M0 ${GROUND + 16}h1440v14H0z`} fill="var(--scene-road)" />
      {[14, 246, 520, 842, 1108, 1268, 1412].map((x, i) => <Tree key={x} x={x} s={i % 2 ? 1.2 : 0.95} tone={i % 3 ? 'var(--scene-tree)' : 'var(--scene-tree-2)'} />)}
      {[395, 860, 1262].map((x) => <Lamp key={x} x={x} />)}
      {children}
      <Person x={92} top={rust} skin="#a9703f" carries="guitar" />
      <Person x={318} top={gold} skin="#c98d5b" scarf="#f3ead8" flip />
      <Person x={566} top="#f3ead8" skin="#8a5630" carries="box" />
      <Person x={806} top={slate} skin="#c98d5b" flip standing />
      <Person x={836} top={rust} skin="#a9703f" scarf={gold} standing carries="camera" />
      <Person x={1070} top={gold} skin="#8a5630" flip carries="drill" />
      <Person x={1210} top="#f3ead8" skin="#c98d5b" scarf={slate} />
    </>
  );
}

const stars = [[60, 40], [190, 92], [310, 30], [450, 70], [560, 24], [700, 84], [820, 36], [930, 100], [1180, 40], [1330, 90], [1400, 30], [250, 140], [620, 130], [1090, 126]] as const;

const street = {
  hero: 'w-full h-[300px] sm:h-[340px] xl:h-[23.6vw]',
  banner: 'h-[92%] w-full sm:w-[70%]',
  footer: 'w-full h-[92%]',
  side: 'w-full h-[300px] xl:h-[360px]',
};
/** Sky, sun or moon, and street. Fills its positioned parent. The banner leaves room for a title on its left. */
export function Scene({ className, variant = 'hero' }: { className?: string; variant?: keyof typeof street }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden bg-(image:--scene-sky)', className)}>
      <svg viewBox="0 0 1440 420" className="absolute top-0 right-0 h-[420px] w-[1440px] max-w-none">
        {stars.map(([x, y]) => <circle key={x} cx={x} cy={y * 2.2} r="1.500" fill="#fde68a" style={{ opacity: 'var(--scene-star)' }} />)}
        <Cloud x={790} y={150} s={1.4} /><Cloud x={1010} y={250} delay={-6} /><Cloud x={1300} y={70} s={1.1} delay={-10} />
      </svg>
      <div className={cn('absolute rounded-full bg-[#fcd34d] shadow-[0_0_90px_36px_var(--scene-glow)]', variant === 'hero' ? 'top-[11%] right-[8%] size-9 sm:top-[17%] sm:right-[11%] sm:size-20' : 'top-6 right-[8%] size-11')} />
      <svg viewBox="0 90 1440 310" preserveAspectRatio={variant === 'banner' || variant === 'footer' ? 'xMaxYMax slice' : 'xMidYMax slice'} className={cn('absolute right-0 bottom-0', street[variant])}>
        <Street><Stall x={588} /></Street>
      </svg>
    </div>
  );
}
