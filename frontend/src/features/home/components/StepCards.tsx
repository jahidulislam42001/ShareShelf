import { CalendarDays, Handshake, HandCoins, Tag } from 'lucide-react';

const steps = [
  { icon: <Tag size={22} />, title: 'List it or find it', text: 'Owners add photos and a daily price. Borrowers search their own neighbourhood first.' },
  { icon: <CalendarDays size={22} />, title: 'Pick the days', text: 'Choose dates in the calendar and see the full price. The owner approves or declines.' },
  { icon: <HandCoins size={22} />, title: 'Pay and collect', text: 'Pay on ShareShelf, then meet in a public place and check the item together.' },
  { icon: <Handshake size={22} />, title: 'Return and review', text: 'Bring it back on time. The owner confirms, gets the money, and you review each other.' },
];
export const StepCards = () => (
  <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
    {steps.map((s, i) => (
      <li key={s.title} className="reveal relative overflow-hidden rounded-2xl border border-border bg-surface px-6 pt-14 pb-8 text-center">
        <span aria-hidden className="absolute inset-x-0 top-1 text-[76px] leading-none font-extrabold text-gold/18 tabular-nums">0{i + 1}</span>
        <span className="relative mx-auto grid size-13 place-items-center rounded-full bg-navy text-gold dark:bg-surface-2">{s.icon}</span>
        <h3 className="mt-5 text-[17px] font-bold">{s.title}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.text}</p>
      </li>
    ))}
  </ol>
);
