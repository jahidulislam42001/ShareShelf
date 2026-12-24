import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'glass' | 'ink';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';
const variants: Record<Variant, string> = {
  primary: 'bg-cta font-bold text-on-brand shadow-[0_1px_2px_rgba(28,25,23,0.12)] hover:brightness-92',
  outline: 'border border-border bg-surface text-text hover:border-brand',
  ghost: 'text-muted hover:bg-surface-2 hover:text-text',
  danger: 'border border-danger/40 text-danger hover:bg-danger/10',
  glass: 'border border-border bg-surface/75 text-text backdrop-blur-sm hover:border-brand',
  ink: 'bg-ink text-white hover:bg-ink-2 dark:bg-surface-2',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-4 text-[13px]', md: 'h-11 px-5 text-sm', lg: 'h-13 px-6 text-base sm:px-7' };

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  cn(base, variants[variant], sizes[size], className);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}
export function Button({ variant, size, loading, icon, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
}
export function ButtonLink({ variant, size, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, className as string | undefined)} {...rest} />;
}
