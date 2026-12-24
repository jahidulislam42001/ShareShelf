import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/utils/cn';

export function ThemeToggle({ onPanel }: { onPanel?: boolean }) {
  const { dark, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      className={cn('grid size-10 place-items-center rounded-xl border transition hover:border-gold', onPanel ? 'border-on-panel/20 text-on-panel' : 'border-border')}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
