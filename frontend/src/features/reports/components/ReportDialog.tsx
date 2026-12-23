import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/shared/components/Button';
import { SelectField, TextAreaField } from '@/shared/components/Field';
import { Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';
import { reportCategoryLabels } from '@/shared/lib/labels';
import type { ReportCategory, ReportTarget } from '@/shared/types/domain';
import { useCreateReport } from '../hooks/useReports';

const categories: Record<ReportTarget, ReportCategory[]> = {
  USER: ['SUSPICIOUS_USER', 'HARASSMENT', 'FAKE_ACCOUNT'],
  ITEM: ['INAPPROPRIATE_LISTING', 'MISLEADING_DESCRIPTION', 'DAMAGED_ITEM'],
  BORROWING: ['BORROWING_DISPUTE', 'DAMAGED_ITEM', 'HARASSMENT'],
};
const schema = z.object({
  category: z.enum(Object.keys(reportCategoryLabels) as [ReportCategory, ...ReportCategory[]], 'Choose what is wrong.'),
  description: z.string().trim().min(10, 'Tell us what happened in at least 10 characters.').max(1000, 'Use at most 1,000 characters.'),
});
export function ReportDialog({ targetType, targetId, label, onClose }: { targetType: ReportTarget; targetId: string; label: string; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const report = useCreateReport(onClose);
  return (
    <Modal title={`Report ${label}`} onClose={onClose}>
      <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => report.mutate({ ...v, targetType, targetId }))}>
        <p className="text-sm text-muted">Moderators see your name. The person you report doesn’t.</p>
        <SelectField label="What is wrong?" placeholder="Choose a reason" options={categories[targetType].map((value) => ({ value, label: reportCategoryLabels[value] }))} error={errors.category?.message} {...register('category')} />
        <TextAreaField label="What happened?" error={errors.description?.message} {...register('description')} />
        <FormError error={report.error} />
        <Button type="submit" loading={report.isPending} className="w-full">Send report</Button>
      </form>
    </Modal>
  );
}
