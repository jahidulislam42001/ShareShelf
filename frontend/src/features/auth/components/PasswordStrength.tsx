import { cn } from '@/shared/utils/cn';

const words = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
export function passwordScore(value: string): number {
  if (value.length < 8 || !/[a-z]/i.test(value) || !/\d/.test(value)) return value ? 1 : 0;
  return 2 + Number(value.length >= 12) + Number(/[^a-z0-9]/i.test(value) || (/[a-z]/.test(value) && /[A-Z]/.test(value)));
}
export function PasswordStrength({ value }: { value: string }) {
  const score = passwordScore(value);
  const word = value && value.length < 8 ? words[0] : words[score];
  return (
    <div className="-mt-2">
      <div aria-hidden className="grid grid-cols-4 gap-1.5">{[1, 2, 3, 4].map((n) => <span key={n} className={cn('h-1.5 rounded-full transition-colors', n > score ? 'bg-border' : score < 2 ? 'bg-danger' : score < 4 ? 'bg-brand' : 'bg-success')} />)}</div>
      <p className="mt-1.5 text-[13px] text-muted">{value ? `${word}. ` : ''}At least 8 characters with a letter and a number.</p>
    </div>
  );
}
