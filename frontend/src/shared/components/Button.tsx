import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'glass' | 'navy';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';
const variants: Record<Variant, string> = {
  primary: 'bg-gold text-navy shadow-sm hover:bg-gold-soft hover:shadow-[0_10px_30px_-8px_rgba(245,158,11,0.45)]',
  outline: 'border border-border bg-surface text-text hover:border-gold',
  ghost: 'text-muted hover:bg-surface-2 hover:text-text',
  danger: 'border border-danger/40 text-danger hover:bg-danger/10',
  glass: 'border border-white/15 bg-white/[0.06] text-white backdrop-blur-sm hover:bg-white/[0.12]',
  navy: 'bg-navy text-white hover:bg-navy-2 dark:bg-surface-2',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-4 text-[13px]', md: 'h-11 px-5 text-sm', lg: 'h-13 px-7 text-[15px]' };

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
