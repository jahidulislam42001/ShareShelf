import { EyeOff, Flag, House, MapPinOff, UsersRound } from 'lucide-react';
import { Container } from '@/shared/components/Layout';

const points = [
  { icon: <MapPinOff size={20} />, title: 'Areas, not addresses', text: 'People see your neighbourhood’s name. There is no map of homes and no location tracking.' },
  { icon: <EyeOff size={20} />, title: 'Contact details stay hidden', text: 'Your email and phone number never appear on your public profile.' },
  { icon: <UsersRound size={20} />, title: 'Meet in public', text: 'Every handover plan starts from a public place, such as a library or a station.' },
  { icon: <Flag size={20} />, title: 'Report and block', text: 'Local moderators review reports. Blocking someone ends all contact at once.' },
];
export function PrivacySection() {
  return (
    <section className="relative overflow-hidden bg-panel py-28 text-on-panel sm:py-36">
      <div className="absolute top-1/2 left-1/3 size-[46rem] -translate-1/2 rounded-full bg-gold/10 blur-3xl" />
      <Container className="relative grid items-center gap-16 lg:grid-cols-2">
        <svg viewBox="0 0 440 440" className="reveal mx-auto w-full max-w-110" aria-hidden>
          <g fill="none" stroke="currentColor" strokeOpacity=".14"><circle cx="220" cy="220" r="205" /><circle cx="220" cy="220" r="152" /><circle cx="220" cy="220" r="102" /></g>
          <g className="orbit">{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={220 + 152 * Math.cos(a)} cy={220 + 152 * Math.sin(a)} r={i % 3 ? 2.5 : 5} fill="#f59e0b" />; })}<circle cx="220" cy="15" r="6" fill="#f59e0b" /><circle cx="220" cy="425" r="4" fill="#f59e0b" /></g>
          <rect x="158" y="158" width="124" height="124" rx="26" fill="#f59e0b" fillOpacity=".14" stroke="#f59e0b" strokeOpacity=".35" />
          <House x="192" y="192" width="56" height="56" color="#f59e0b" strokeWidth={1.6} />
        </svg>
        <div className="reveal">
          <h2 className="text-[clamp(2rem,4vw,3rem)]">Your home address <span className="text-sweep">stays yours.</span></h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-on-panel/75">Lending to neighbours should never mean telling strangers where you live. ShareShelf is built around that.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {points.map((p) => <div key={p.title} className="rounded-2xl border border-on-panel/10 bg-panel-card p-5"><span className="text-accent">{p.icon}</span><p className="mt-3 font-medium">{p.title}</p><p className="mt-1.5 text-sm leading-relaxed text-on-panel/75">{p.text}</p></div>)}
          </div>
        </div>
      </Container>
    </section>
  );
}
