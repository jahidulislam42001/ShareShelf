import { CalendarDays, Handshake, Search } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { FindPanel, HandoverPanel, RequestPanel } from './StepPanels';

const steps = [
  { icon: <Search size={20} />, title: 'Find it on campus', text: 'Search your own department first, then related ones, then the whole university. Every item shows its price per day.', panel: <FindPanel /> },
  { icon: <CalendarDays size={20} />, title: 'Ask for the days you need', text: 'Pick open dates in the item’s calendar and see the full price and any deposit before you send anything. The owner approves or declines, sees your verified student ID once they approve, and approved dates can’t be double-booked.', panel: <RequestPanel /> },
  { icon: <Handshake size={20} />, title: 'Pay, meet, bring it back', text: 'Pay on ShareShelf, then agree on a meeting point on campus. We hold the money until the item is back, and the owner gets it then. An owner can ask for a deposit too, and you get it back after a good return. Record the condition with photos, confirm the handover on both sides, and do the same when it comes home.', panel: <HandoverPanel /> },
];
export function HowItWorks() {
  return (
    <ol className="space-y-20 sm:space-y-28">
      {steps.map((s, i) => (
        <li key={s.title} className="reveal grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div className={cn(i % 2 === 1 && 'lg:order-2')}>
            <div className="flex items-end gap-5"><span className="display text-6xl text-brand/60 tabular-nums">0{i + 1}</span><span className="mb-2 h-px flex-1 bg-gradient-to-r from-accent/40 to-transparent" /></div>
            <div className="mt-7 flex items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-accent">{s.icon}</span><h3 className="text-3xl font-bold">{s.title}</h3></div>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted">{s.text}</p>
          </div>
          {s.panel}
        </li>
      ))}
    </ol>
  );
}
