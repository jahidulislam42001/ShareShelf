import { cn } from '@/shared/utils/cn';

export function AreaChecklist({ label, options, value, onChange, error }: { label: string; options: { id: string; name: string }[]; value: string[]; onChange: (ids: string[]) => void; error?: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      {options.length === 0 && <p className="text-sm text-muted">There is nothing to choose from yet.</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = value.includes(o.id);
          return (
            <label key={o.id} className={cn('cursor-pointer rounded-full border px-4 py-2 text-sm transition has-focus-visible:outline-2 has-focus-visible:outline-brand', checked ? 'border-brand bg-brand/15 font-medium' : 'border-border hover:border-brand/60')}>
              <input type="checkbox" className="sr-only" checked={checked} onChange={() => onChange(checked ? value.filter((v) => v !== o.id) : [...value, o.id])} />{o.name}
            </label>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-1.5 text-[13px] text-danger">{error}</p>}
    </fieldset>
  );
}
