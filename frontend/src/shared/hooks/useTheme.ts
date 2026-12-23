import { useCallback, useSyncExternalStore } from 'react';
import { storage } from '@/shared/lib/storage';

const listeners = new Set<() => void>();
const isDark = () => document.documentElement.classList.contains('dark');

export function useTheme() {
  const dark = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, isDark);
  const toggle = useCallback(() => {
    const next = !isDark();
    document.documentElement.classList.toggle('dark', next);
    storage.set('local', 'shareshelf.theme', next ? 'dark' : 'light');
    listeners.forEach((cb) => cb());
  }, []);
  return { dark, toggle };
}
