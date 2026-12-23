import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/utils/cn';

export function ThemeToggle({ onDark }: { onDark?: boolean }) {
  const { dark, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      className={cn('grid size-9 place-items-center rounded-full border transition hover:border-gold', onDark ? 'border-white/20 text-white/90' : 'border-border')}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
