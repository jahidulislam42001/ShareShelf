import { Thing, type ThingName } from '@/shared/components/ItemArt';

/** An apartment block at dusk whose lit windows are shelves: the neighbourhood is the collection. */
const windows: (ThingName | 'dark' | 'curtain')[][] = [
  ['curtain', 'books', 'dark', 'guitar'],
  ['camera', 'dark', 'plant', 'curtain'],
  ['dark', 'drill', 'calculator', 'headphones'],
  ['mixer', 'curtain', 'chair', 'dark'],
  ['cricket', 'circuit', 'dark', 'box'],
];
const artVars = { '--art-body': '#1b2547', '--art-accent': '#c2540a', '--art-light': '#fff6e0', '--art-soft': '#8d5a1b' } as React.CSSProperties;

export function ShelfBuilding({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 720" className={className} preserveAspectRatio="xMidYMax slice" aria-hidden style={artVars}>
      <defs>
        <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fcd34d" /><stop offset="1" stopColor="#f59e0b" /></linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1f2a52" /><stop offset="1" stopColor="#121a38" /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#f59e0b" stopOpacity=".32" /><stop offset="1" stopColor="#f59e0b" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="290" cy="420" rx="330" ry="330" fill="url(#halo)" />
      <path d="M0 720V430h70v-60h50v350zM470 720V350h50v90h60v280z" fill="#0f1733" />
      {[[18, 470], [44, 470], [18, 520], [44, 570], [86, 410], [86, 460], [490, 390], [490, 450], [530, 480], [530, 540]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="14" height="20" fill="#f59e0b" opacity=".28" />)}
      <path d="M150 96h48V58h36v38h180v-24h30v24" fill="none" stroke="#2a3768" strokeWidth="8" />
      <path d="M430 72V26M416 40h28M421 52h18" stroke="#2a3768" strokeWidth="4" />
      <rect x="92" y="96" width="396" height="640" rx="6" fill="url(#wall)" />
      <rect x="82" y="88" width="416" height="16" rx="4" fill="#2a3768" />
      {windows.map((row, r) => row.map((content, c) => {
        const x = 114 + c * 91, y = 128 + r * 118;
        const lit = content !== 'dark';
        return (
          <g key={`${r}${c}`}>
            <rect x={x - 4} y={y - 4} width="86" height="94" rx="5" fill="#0c1430" />
            <rect x={x} y={y} width="78" height="86" rx="2" fill={lit ? 'url(#lit)' : '#18224a'} className={lit ? 'window-glow' : undefined} style={{ animationDelay: `${(r * 4 + c) * -1.3}s` }} />
            {content === 'curtain' && <path d={`M${x} ${y}h30q-4 50-24 86h-6zM${x + 78} ${y}h-30q4 50 24 86h6z`} fill="#c2540a" opacity=".55" />}
            {content === 'dark' && <path d={`M${x + 39} ${y}v86M${x} ${y + 40}h78`} stroke="#0c1430" strokeWidth="4" />}
            {content !== 'curtain' && content !== 'dark' && <svg x={x + 6} y={y + 17} width="66" height="66" viewBox="0 0 100 92" overflow="visible"><Thing name={content} /></svg>}
            <rect x={x - 9} y={y + 86} width="96" height="8" rx="2" fill="#33427a" />
          </g>
        );
      }))}
    </svg>
  );
}
