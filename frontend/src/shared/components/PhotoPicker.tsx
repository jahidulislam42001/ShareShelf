import { ImagePlus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { validateImage } from '@/shared/lib/images';

interface Props { label: string; hint?: string; files: File[]; onChange: (files: File[]) => void; max?: number }
/** Chooses photos to upload with the form. Type and size are checked here for speed, and again by the server. */
export function PhotoPicker({ label, hint, files, onChange, max = 6 }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  function add(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    const problem = incoming.map(validateImage).find(Boolean) ?? (files.length + incoming.length > max ? `You can add up to ${max} photos.` : undefined);
    setError(problem);
    if (!problem) onChange([...files, ...incoming]);
    if (input.current) input.current.value = '';
  }
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-3">
        {previews.map((url, i) => (
          <div key={url} className="relative">
            <img src={url} alt={`Selected photo ${i + 1}`} className="size-24 rounded-xl border border-border object-cover" />
            <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(files.filter((_, n) => n !== i))} className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-ink text-white"><X size={14} /></button>
          </div>
        ))}
        {files.length < max && (
          <label className="grid size-24 cursor-pointer place-items-center rounded-xl border border-dashed border-border bg-surface-2/50 text-muted transition hover:border-brand hover:text-accent has-focus-visible:outline-2 has-focus-visible:outline-brand">
            <ImagePlus size={22} />
            <span className="sr-only">Add photos</span>
            <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => add(e.target.files)} />
          </label>
        )}
      </div>
      {error ? <p role="alert" className="mt-1.5 text-[13px] text-danger">{error}</p> : <p className="mt-1.5 text-[13px] text-muted">{hint ?? 'JPEG, PNG or WebP, up to 5 MB each.'}</p>}
    </div>
  );
}
