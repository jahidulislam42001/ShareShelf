import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { AvailabilityCalendar } from '@/features/availability/components/AvailabilityCalendar';
import { useAvailability } from '@/features/availability/hooks/useAvailability';
import { Button } from '@/shared/components/Button';
import { TextAreaField } from '@/shared/components/Field';
import { ErrorState, FormError, Skeleton } from '@/shared/components/States';
import { formatRange, inclusiveDays } from '@/shared/lib/dates';
import { formatMoney, rentalTotal } from '@/shared/lib/money';
import type { Availability, ItemDetail } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import { useRequestItem } from '../hooks/useBorrowing';
import { borrowRequestSchema, type BorrowRequestForm } from '../schemas';

export function RequestForm({ item }: { item: ItemDetail }) {
  const availability = useAvailability(item.id);
  if (availability.isPending) return <Skeleton className="h-96" />;
  if (!availability.data) return <ErrorState error={availability.error} onRetry={() => void availability.refetch()} />;
  return <LoadedForm item={item} availability={availability.data} />;
}
function LoadedForm({ item, availability }: { item: ItemDetail; availability: Availability }) {
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitted } } = useForm<BorrowRequestForm>({
    resolver: zodResolver(borrowRequestSchema(availability.maxBorrowDays, availability.periods)), defaultValues: { startDate: '', returnDate: '', message: '' },
  });
  const request = useRequestItem(item.id, (b) => navigate(`/borrowings/${b.id}`));
  const { startDate, returnDate } = watch();
  const setRange = (start: string, end: string) => { setValue('startDate', start); setValue('returnDate', end, { shouldValidate: isSubmitted }); };
  const dateError = errors.startDate?.message ?? errors.returnDate?.message;
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((body) => request.mutate(body))}>
      <AvailabilityCalendar periods={availability.periods} start={startDate} end={returnDate} maxDays={availability.maxBorrowDays} onChange={setRange} />
      {startDate && returnDate && <div aria-live="polite" className="rounded-xl bg-surface-2 px-4 py-3.5 text-sm">
        <p className="font-medium">{formatRange(startDate, returnDate)}</p>
        <p className="mt-2 flex items-baseline justify-between gap-3 text-muted">{formatMoney(item.pricePerDay)} × {plural(inclusiveDays(startDate, returnDate), 'day')}<span className="text-xl font-bold text-text">{formatMoney(rentalTotal(item.pricePerDay, startDate, returnDate))}</span></p>
        {item.deposit > 0 && <p className="mt-1.5 flex items-baseline justify-between gap-3 text-muted">Refundable deposit<span className="font-semibold text-text">{formatMoney(item.deposit)}</span></p>}
      </div>}
      {dateError && <p role="alert" className="text-[13px] text-danger">{dateError}</p>}
      <TextAreaField label="Message to the owner" rows={3} placeholder="What do you need it for?" error={errors.message?.message} {...register('message')} />
      <FormError error={request.error} />
      <Button type="submit" className="w-full" loading={request.isPending}>Request to borrow</Button>
      <p className="text-center text-[13px] text-muted">You pay nothing now. If the owner approves, you pay here on ShareShelf, and they see your name, student ID, department and year until the loan ends.</p>
    </form>
  );
}
