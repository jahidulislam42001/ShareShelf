import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/utils/cn';

const inputBase =
  'border border-border bg-surface px-3.5 text-[15px] text-text placeholder:text-muted/70 transition focus:border-gold focus:outline-none focus:ring-3 focus:ring-gold/20 disabled:opacity-60 aria-[invalid=true]:border-danger';
export const inputClass = `w-full rounded-xl ${inputBase}`;
/** Rounded controls for toolbars. The width is up to the caller. */
export const toolbarInputClass = `h-12 rounded-full ${inputBase}`;

interface FieldShellProps {
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
}
function FieldShell({ id, label, hint, error, optional, className, children }: FieldShellProps & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] text-danger">{error}</p>}
    </div>
  );
}
const describedBy = (id: string, error?: string, hint?: ReactNode) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

type InputProps = FieldShellProps & InputHTMLAttributes<HTMLInputElement>;
export function TextField({ label, hint, error, optional, className, ...input }: InputProps) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, hint, error, optional, className }}>
      <input id={id} className={cn(inputClass, 'h-11')} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...input} />
    </FieldShell>
  );
}

export function PasswordField({ label, hint, error, optional, className, ...input }: InputProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell {...{ id, label, hint, error, optional, className }}>
      <div className="relative">
        <input id={id} type={visible ? 'text' : 'password'} className={cn(inputClass, 'h-11 pr-12')} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...input} />
        <button type="button" onClick={() => setVisible((v) => !v)} className="absolute inset-y-0 right-1 grid w-10 place-items-center text-muted hover:text-text" aria-label={visible ? 'Hide characters' : 'Show characters'}>
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </FieldShell>
  );
}

export function TextAreaField({ label, hint, error, optional, className, ...input }: FieldShellProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, hint, error, optional, className }}>
      <textarea id={id} rows={4} className={cn(inputClass, 'py-2.5')} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...input} />
    </FieldShell>
  );
}

export interface Option {
  value: string;
  label: string;
}
export function SelectField({ label, hint, error, optional, className, options, placeholder, ...input }: FieldShellProps & SelectHTMLAttributes<HTMLSelectElement> & { options: Option[]; placeholder?: string }) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, hint, error, optional, className }}>
      <select id={id} className={cn(inputClass, 'h-11 pr-8')} aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...input}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({ label, hint, error, className, ...input }: { label: ReactNode; hint?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm">
        <input id={id} type="checkbox" className="mt-0.5 size-4.5 shrink-0 accent-gold" aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...input} />
        <span>{label}</span>
      </label>
      {hint && !error && <p id={`${id}-hint`} className="mt-1 pl-7 text-[13px] text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 pl-7 text-[13px] text-danger">{error}</p>}
    </div>
  );
}
