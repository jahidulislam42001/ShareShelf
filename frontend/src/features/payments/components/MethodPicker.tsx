import { CreditCard, Landmark, Smartphone } from 'lucide-react';
import { paymentMethodLabels } from '@/shared/lib/labels';
import type { PaymentMethod, PayoutMethod } from '@/shared/types/domain';

type Method = PaymentMethod | PayoutMethod;
const details: Record<Method, { icon: typeof Smartphone; hint: string }> = {
  BKASH: { icon: Smartphone, hint: 'Mobile wallet' },
  NAGAD: { icon: Smartphone, hint: 'Mobile wallet' },
  CARD: { icon: CreditCard, hint: 'Debit or credit card' },
  BANK: { icon: Landmark, hint: 'Bank account' },
};
export function MethodPicker<M extends Method>({ legend, methods, value, onChange }: { legend: string; methods: readonly M[]; value: M; onChange: (method: M) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{legend}</legend>
      <div className="space-y-2">{methods.map((m) => {
        const { icon: Icon, hint } = details[m];
        return (
          <label key={m} className="flex cursor-pointer items-center gap-4 rounded-xl border border-border px-4 py-3 transition hover:border-brand/60 has-checked:border-brand has-checked:bg-brand/8 has-focus-visible:outline-2 has-focus-visible:outline-brand">
            <Icon size={20} className="shrink-0 text-accent" />
            <span className="flex flex-1 flex-wrap items-baseline gap-x-2.5"><span className="font-semibold">{paymentMethodLabels[m]}</span><span className="text-[13px] text-muted">{hint}</span></span>
            <input type="radio" name="method" checked={value === m} onChange={() => onChange(m)} aria-label={paymentMethodLabels[m]} className="size-4.5 accent-brand" />
          </label>
        );
      })}</div>
    </fieldset>
  );
}
/** The simulation never asks for account or card details, and says that nothing is charged. */
export const DemoNotice = ({ children }: { children: string }) => <p className="rounded-xl bg-info/10 px-4 py-3 text-sm"><strong className="font-semibold">Demo.</strong> {children}</p>;
