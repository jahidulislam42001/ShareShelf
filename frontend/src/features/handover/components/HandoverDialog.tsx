import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { queryKeys } from '@/shared/api/queryKeys';
import { Button } from '@/shared/components/Button';
import { SelectField, TextAreaField, TextField } from '@/shared/components/Field';
import { Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { optionsOf, placeTypeLabels } from '@/shared/lib/labels';
import type { BorrowingDetail } from '@/shared/types/domain';
import { handoverApi, type HandoverRequest } from '../api/handoverApi';
import { handoverSchema, type HandoverForm } from '../schemas';

export function HandoverDialog({ borrowing, onClose }: { borrowing: BorrowingDetail; onClose: () => void }) {
  const plan = borrowing.handover;
  const { register, handleSubmit, formState: { errors } } = useForm<HandoverForm>({
    resolver: zodResolver(handoverSchema), defaultValues: { placeType: plan?.placeType, placeLabel: plan?.placeLabel ?? '', scheduledAt: `${borrowing.startDate}T17:00`, note: '' },
  });
  const propose = useApiMutation((body: HandoverRequest) => handoverApi.propose(borrowing.id, body), { invalidate: [queryKeys.borrowings, queryKeys.notifications], success: 'Handover plan sent', toastError: false, onSuccess: onClose });
  return (
    <Modal title="Plan the handover" onClose={onClose}>
      <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => propose.mutate({ ...v, scheduledAt: new Date(v.scheduledAt).toISOString() }))}>
        <p className="flex gap-3 rounded-xl bg-surface-2 p-4 text-sm"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" />Meet somewhere public. Please don’t enter a home address.</p>
        <SelectField label="Kind of place" placeholder="Choose a public place" options={optionsOf(placeTypeLabels)} error={errors.placeType?.message} {...register('placeType')} />
        <TextField label="Meeting point" placeholder="Community library, front desk" error={errors.placeLabel?.message} {...register('placeLabel')} />
        <TextField label="Date and time" type="datetime-local" error={errors.scheduledAt?.message} {...register('scheduledAt')} />
        <TextAreaField label="Note" optional rows={2} error={errors.note?.message} {...register('note')} />
        <FormError error={propose.error} />
        <Button type="submit" className="w-full" loading={propose.isPending}>Send plan</Button>
      </form>
    </Modal>
  );
}
