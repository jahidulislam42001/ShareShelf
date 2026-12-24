import { Check, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Thing, type ThingName } from '@/shared/components/ItemArt';

const Frame = ({ children, label }: { children: ReactNode; label: string }) => (
  <div aria-hidden className="relative overflow-hidden rounded-3xl bg-panel p-6 text-on-panel shadow-[0_40px_80px_-30px_rgba(10,16,36,0.45)] sm:p-10">
    <div className="absolute -top-24 -right-24 size-72 rounded-full bg-gold/15 blur-3xl" />
    <p className="absolute top-5 right-5 rounded-full border border-on-panel/10 bg-panel-card px-3 py-1.5 text-xs font-medium">{label}</p>
    <div className="relative mt-10">{children}</div>
  </div>
);
const Row = ({ thing, title, place, action }: { thing: ThingName; title: string; place: string; action: ReactNode }) => (
  <div className="flex items-center gap-4 rounded-2xl border border-on-panel/10 bg-panel-card p-3">
    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#f1ebdd]" style={{ '--art-body': '#1b2547', '--art-light': '#fffaf0', '--art-soft': '#c9bfa8' } as React.CSSProperties}><svg viewBox="0 0 100 100" className="size-10" overflow="visible"><Thing name={thing} /></svg></span>
    <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-medium">{title}</span><span className="flex items-center gap-1 text-[13px] text-on-panel/70"><MapPin size={12} />{place}</span></span>
    {action}
  </div>
);
const chip = 'shrink-0 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy';

export const FindPanel = () => (
  <Frame label="Your community first"><div className="space-y-3">
    <Row thing="calculator" title="Scientific calculator" place="Your neighbourhood" action={<span className={chip}>৳30 a day</span>} />
    <Row thing="camera" title="DSLR camera" place="Your neighbourhood" action={<span className={chip}>৳600 a day</span>} />
    <Row thing="guitar" title="Acoustic guitar" place="Next neighbourhood" action={<span className={chip}>৳200 a day</span>} />
  </div></Frame>
);
export function RequestPanel() {
  const chosen = (d: number) => d >= 10 && d <= 13;
  return (
    <Frame label="Choose your dates">
      <div className="grid grid-cols-7 gap-1.5 text-center text-sm tabular-nums">
        {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => <span key={d} className={chosen(d) ? 'rounded-lg bg-gold py-2.5 font-semibold text-navy' : [4, 5, 6, 20, 21].includes(d) ? 'py-2.5 text-on-panel/40 line-through' : 'rounded-lg bg-panel-card py-2.5 text-on-panel/80'}>{d}</span>)}
      </div>
      <p className="mt-5 flex items-center justify-between rounded-xl bg-panel-card px-4 py-3 text-[15px]"><span className="text-on-panel/70">4 days at ৳600</span><span className="text-lg font-bold">৳2,400</span></p>
      <p className="mt-3 rounded-2xl rounded-bl-sm border border-on-panel/10 bg-panel-card p-4 text-[15px] text-on-panel/80">Hi! I need it for a photo walk. I’ll keep it in its bag.</p>
    </Frame>
  );
}
export const HandoverPanel = () => (
  <Frame label="Both sides confirm"><ol className="space-y-5">
    {['Paid on ShareShelf', 'Met at the community library', 'Both confirmed the handover', 'Returned, and the owner is paid'].map((t, i) => (
      <li key={t} className="flex items-center gap-4 text-[15px]"><span className={i < 3 ? 'grid size-9 place-items-center rounded-full bg-gold text-navy' : 'size-9 rounded-full border border-dashed border-on-panel/30'}>{i < 3 && <Check size={17} />}</span><span className={i < 3 ? '' : 'text-on-panel/70'}>{t}</span></li>
    ))}
  </ol></Frame>
);
