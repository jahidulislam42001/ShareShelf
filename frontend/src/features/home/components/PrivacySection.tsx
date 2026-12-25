import { EyeOff, Flag, GraduationCap, HandCoins, IdCard } from 'lucide-react';
import { Container } from '@/shared/components/Layout';

const points = [
  { icon: <IdCard size={20} />, title: 'Every student is checked', text: 'An administrator compares each student ID card with the account before anyone can lend or borrow.' },
  { icon: <HandCoins size={20} />, title: 'Owners know who has it', text: 'Once you approve a request, you see the borrower’s name, student ID, department and year.' },
  { icon: <EyeOff size={20} />, title: 'ID numbers stay private', text: 'Your profile only says you’re a verified student. Your ID, email and phone are never on it.' },
  { icon: <Flag size={20} />, title: 'Report and block', text: 'Moderators review reports and take down bad listings. Blocking someone ends all contact at once.' },
];
export function PrivacySection() {
  return (
    <section className="relative overflow-hidden bg-panel py-28 text-on-panel sm:py-36">
      <div className="absolute top-1/2 left-1/3 size-[46rem] -translate-1/2 rounded-full bg-brand/10 blur-3xl" />
      <Container className="relative grid items-center gap-16 lg:grid-cols-2">
        <svg viewBox="0 0 440 440" className="reveal mx-auto w-full max-w-110" aria-hidden>
          <g fill="none" stroke="currentColor" strokeOpacity=".14"><circle cx="220" cy="220" r="205" /><circle cx="220" cy="220" r="152" /><circle cx="220" cy="220" r="102" /></g>
          <g className="orbit">{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={220 + 152 * Math.cos(a)} cy={220 + 152 * Math.sin(a)} r={i % 3 ? 2.5 : 5} fill="var(--color-brand)" />; })}<circle cx="220" cy="15" r="6" fill="var(--color-brand)" /><circle cx="220" cy="425" r="4" fill="var(--color-brand)" /></g>
          <rect x="158" y="158" width="124" height="124" rx="26" fill="var(--color-brand)" fillOpacity=".14" stroke="var(--color-brand)" strokeOpacity=".35" />
          <GraduationCap x="192" y="192" width="56" height="56" color="var(--color-brand)" strokeWidth={1.6} />
        </svg>
        <div className="reveal">
          <h2 className="text-[clamp(2rem,4vw,3rem)]">Lend to students <span className="text-brand">you can identify.</span></h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-on-panel/75">If something doesn’t come back, you know exactly who has it, and a moderator can step in. Everyone else sees only what they need.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {points.map((p) => <div key={p.title} className="rounded-2xl border border-on-panel/10 bg-panel-card p-5"><span className="text-accent">{p.icon}</span><p className="mt-3 font-medium">{p.title}</p><p className="mt-1.5 text-sm leading-relaxed text-on-panel/75">{p.text}</p></div>)}
          </div>
        </div>
      </Container>
    </section>
  );
}
