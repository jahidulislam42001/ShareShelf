import { Star } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export function Rating({ value, count, className }: { value: number | null; count?: number; className?: string }) {
  if (value === null) return <span className={cn('text-[13px] text-muted', className)}>No reviews yet</span>;
  return (
    <span className={cn('inline-flex items-center gap-1 text-[13px] text-muted', className)}>
      <Star size={14} className="fill-brand text-brand" aria-hidden />
      <span className="sr-only">Rated </span><span className="font-medium text-text tabular-nums">{value.toFixed(1)}</span>
      {count !== undefined && <span>({count})</span>}
    </span>
  );
}

export function StarInput({ label, value, onChange, error }: { label: string; value: number; onChange: (value: number) => void; error?: string }) {
  return (
    <fieldset>
      <div className="flex items-center justify-between gap-4">
        <legend className="float-left text-sm font-medium">{label}</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded p-1 has-focus-visible:outline-2 has-focus-visible:outline-brand">
              <input type="radio" name={label} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${label}: ${n} of 5`} />
              <Star size={24} className={n <= value ? 'fill-brand text-brand' : 'text-border'} />
            </label>
          ))}
        </div>
      </div>
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
    </fieldset>
  );
}
