import { useCallback, useSyncExternalStore } from 'react';
import { storage } from '@/shared/lib/storage';

const KEY = 'shareshelf.theme';
const listeners = new Set<() => void>();
const isDark = () => document.documentElement.classList.contains('dark');

function apply(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  listeners.forEach((cb) => cb());
}

/* index.html sets the first theme before the page paints. These keep it right while the page is open:
   the device can switch mode, and the choice can change in another tab. */
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!storage.get('local', KEY)) apply(e.matches);
});
window.addEventListener('storage', (e) => {
  if (e.key === KEY && e.newValue) apply(e.newValue === 'dark');
});

export function useTheme() {
  const dark = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, isDark);
  const toggle = useCallback(() => {
    const next = !isDark();
    storage.set('local', KEY, next ? 'dark' : 'light');
    apply(next);
  }, []);
  return { dark, toggle };
}
