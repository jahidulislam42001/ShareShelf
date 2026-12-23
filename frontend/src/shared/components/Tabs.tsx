import { cn } from '@/shared/utils/cn';

export interface TabItem<T extends string> { value: T; label: string; count?: number }
export function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex gap-6 overflow-x-auto border-b border-border">
      {items.map((item) => (
        <button key={item.value} type="button" aria-pressed={item.value === value} onClick={() => onChange(item.value)}
          className={cn('-mb-px shrink-0 border-b-2 px-1 pb-3 text-[15px] font-medium transition focus-visible:outline-offset-[-2px]', item.value === value ? 'border-gold text-accent' : 'border-transparent text-muted hover:text-text')}>
          {item.label}
          {item.count !== undefined && item.count > 0 && <span className="ml-2 rounded-full bg-surface-2 px-2 py-0.5 text-xs tabular-nums">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
