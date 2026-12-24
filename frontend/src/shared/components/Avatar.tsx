import { cn } from '@/shared/utils/cn';

const sizes = { sm: 'size-8 text-xs', md: 'size-11 text-sm', lg: 'size-24 text-3xl' };
export function Avatar({ name, url, size = 'md', className }: { name: string; url: string | null; size?: keyof typeof sizes; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
  if (url) return <img src={url} alt="" className={cn('shrink-0 rounded-full object-cover', sizes[size], className)} />;
  return <span aria-hidden className={cn('grid shrink-0 place-items-center rounded-full bg-navy font-semibold text-gold dark:bg-surface-2', sizes[size], className)}>{initials}</span>;
}
