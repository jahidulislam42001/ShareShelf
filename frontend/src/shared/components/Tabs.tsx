import { cn } from '@/shared/utils/cn';

export interface TabItem<T extends string> { value: T; label: string; count?: number }
export function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1 shadow-xs">
      {items.map((item) => (
        <button key={item.value} type="button" aria-pressed={item.value === value} onClick={() => onChange(item.value)}
          className={cn('h-9 shrink-0 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-offset-[-2px]', item.value === value ? 'bg-cta text-on-brand' : 'text-muted hover:bg-surface-2 hover:text-text')}>
          {item.label}
          {item.count !== undefined && item.count > 0 && <span className="ml-2 text-xs tabular-nums opacity-85">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
