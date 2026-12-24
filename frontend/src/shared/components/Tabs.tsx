import { cn } from '@/shared/utils/cn';

export interface TabItem<T extends string> { value: T; label: string; count?: number }
export function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex gap-2.5 overflow-x-auto pb-1">
      {items.map((item) => (
        <button key={item.value} type="button" aria-pressed={item.value === value} onClick={() => onChange(item.value)}
          className={cn('h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-offset-[-2px]', item.value === value ? 'border-navy bg-navy text-white dark:border-text dark:bg-text dark:text-bg' : 'border-border bg-surface text-muted hover:border-gold hover:text-text')}>
          {item.label}
          {item.count !== undefined && item.count > 0 && <span className="ml-2 text-xs tabular-nums opacity-70">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
