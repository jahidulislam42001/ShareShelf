import { useId, useState } from 'react';
import { ButtonLink } from '@/shared/components/Button';
import { Thing, type ThingName } from '@/shared/components/ItemArt';
import { formatMoney } from '@/shared/lib/money';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';

const examples: { name: string; thing: ThingName; perDay: number }[] = [
  { name: 'Camera', thing: 'camera', perDay: 600 }, { name: 'Drill', thing: 'drill', perDay: 250 }, { name: 'Guitar', thing: 'guitar', perDay: 200 }, { name: 'Cricket kit', thing: 'cricket', perDay: 150 }, { name: 'Calculator', thing: 'calculator', perDay: 30 },
];
/** Shows what lending a few days a month adds up to. The prices are examples, and the panel says so. */
export function EarningsEstimator() {
  const [index, setIndex] = useState(0);
  const [days, setDays] = useState(6);
  const id = useId();
  const example = examples[index] ?? { name: '', thing: 'box' as ThingName, perDay: 0 };
  return (
    <div className="reveal grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 className="text-[clamp(2rem,4vw,3rem)]">See what your things could earn</h2>
        <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted">Pick something you own and how often you could lend it. You decide the real price when you list it.</p>
        <div role="group" aria-label="Example item" className="mt-8 flex flex-wrap gap-2.5">{examples.map((e, i) => (
          <button key={e.name} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className={cn('h-11 rounded-full border px-5 text-sm font-medium transition', i === index ? 'border-navy bg-navy text-white dark:border-text dark:bg-text dark:text-bg' : 'border-border bg-surface text-muted hover:border-gold hover:text-text')}>{e.name}</button>
        ))}</div>
        <label htmlFor={id} className="mt-8 flex max-w-lg justify-between text-[15px] font-medium">Days lent each month<span className="tabular-nums">{plural(days, 'day')}</span></label>
        <input id={id} type="range" min={1} max={20} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-3 h-6 w-full max-w-lg cursor-pointer accent-gold" />
      </div>
      <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(160deg,#0a1024,#1b2552_60%,#6b3b1c)] p-8 text-white sm:p-10" style={{ '--art-body': '#8b9be0', '--art-light': '#fffaf0', '--art-soft': '#c9bfa8' } as React.CSSProperties}>
        <svg viewBox="0 0 100 100" className="absolute right-4 bottom-20 size-28 sm:-right-2 sm:-bottom-2 sm:size-60" aria-hidden><Thing name={example.thing} /></svg>
        <p className="text-sm font-medium text-white/70">{example.name} at {formatMoney(example.perDay)} a day</p>
        <p className="mt-3 text-[clamp(2.8rem,6vw,4.2rem)] leading-none font-extrabold tracking-tight tabular-nums" aria-live="polite">{formatMoney(example.perDay * days)}</p>
        <p className="mt-2 text-lg text-white/80">a month</p>
        <ButtonLink to="/items/new" className="mt-10">List yours</ButtonLink>
        <p className="mt-5 text-xs sm:max-w-52 leading-relaxed text-white/70">An example, not a promise. Earnings depend on your price and on requests.</p>
      </div>
    </div>
  );
}
