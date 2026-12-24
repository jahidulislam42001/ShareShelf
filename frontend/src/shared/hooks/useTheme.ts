import { useCallback, useSyncExternalStore } from 'react';
import { storage } from '@/shared/lib/storage';

export type ThemeChoice = 'light' | 'dark' | 'system';

const KEY = 'shareshelf.theme';
const listeners = new Set<() => void>();
const device = window.matchMedia?.('(prefers-color-scheme: dark)');

/** The saved choice. Without one, the page follows the device. */
function read(): ThemeChoice {
  const saved = storage.get('local', KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}
// Kept in memory too, so the menu works where storage is refused.
let choice = read();

function apply(next: ThemeChoice) {
  choice = next;
  document.documentElement.classList.toggle('dark', choice === 'system' ? !!device?.matches : choice === 'dark');
  listeners.forEach((cb) => cb());
}

/* index.html sets the first theme before the page paints. These keep it right while the page is open:
   the device can switch mode, and the choice can change in another tab. */
device?.addEventListener('change', () => apply(choice));
window.addEventListener('storage', (e) => { if (e.key === KEY) apply(read()); });

export function useTheme() {
  const active = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => choice);
  const choose = useCallback((next: ThemeChoice) => {
    if (next === 'system') storage.remove('local', KEY);
    else storage.set('local', KEY, next);
    apply(next);
  }, []);
  return { choice: active, choose };
}
