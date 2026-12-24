import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTheme, type ThemeChoice } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/utils/cn';

const options: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun }, { value: 'dark', label: 'Dark', Icon: Moon }, { value: 'system', label: 'System', Icon: Monitor },
];
export function ThemeMenu() {
  const { choice, choose } = useTheme();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div ref={root} className="relative shrink-0">
      <button ref={button} type="button" aria-label="Theme" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="grid size-9 place-items-center rounded-xl border border-border bg-surface text-text transition hover:border-brand">
        <Sun size={16} className="dark:hidden" /><Moon size={16} className="hidden dark:block" />
      </button>
      {open && (
        <div role="group" aria-label="Choose a theme" className="absolute top-11 right-0 z-50 w-36 rounded-xl border border-border bg-surface p-1 text-sm text-text shadow-lg">
          {options.map(({ value, label, Icon }) => (
            <button key={value} type="button" aria-pressed={choice === value} onClick={() => { choose(value); setOpen(false); button.current?.focus(); }} className={cn('flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 hover:bg-surface-2', choice === value && 'font-bold')}>
              <Icon size={15} className="text-muted" />{label}{choice === value && <Check size={15} className="ml-auto text-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
