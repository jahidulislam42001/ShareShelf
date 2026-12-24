import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { SelectField, TextAreaField } from '@/shared/components/Field';
import { Card, CardTitle } from '@/shared/components/Layout';
import { Modal } from '@/shared/components/Modal';
import { PhotoPicker } from '@/shared/components/PhotoPicker';
import { FormError, QueryView } from '@/shared/components/States';
import { formatDateTime } from '@/shared/lib/dates';
import { conditionLabels, optionsOf } from '@/shared/lib/labels';
import type { ConditionStage } from '@/shared/types/domain';
import { useAddConditionReport, useConditionReports } from '../hooks/useBorrowing';
import { conditionSchema, type ConditionForm } from '../schemas';

export function ConditionReportDialog({ borrowingId, stage, onClose }: { borrowingId: string; stage: ConditionStage; onClose: () => void }) {
  const [photos, setPhotos] = useState<File[]>([]);
  const { register, handleSubmit, formState: { errors } } = useForm<ConditionForm>({ resolver: zodResolver(conditionSchema), defaultValues: { description: '', existingDamage: '' } });
  const add = useAddConditionReport(borrowingId, onClose);
  return (
    <Modal title={stage === 'HANDOVER' ? 'Condition before handover' : 'Condition at return'} onClose={onClose}>
      <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => add.mutate({ body: { ...v, stage }, photos }))}>
        <p className="text-sm text-muted">A saved report can’t be changed or removed. You can add another one later.</p>
        <SelectField label="Condition" placeholder="Choose the condition" options={optionsOf(conditionLabels)} error={errors.condition?.message} {...register('condition')} />
        <TextAreaField label="Description" rows={3} placeholder="What you see, and what is included" error={errors.description?.message} {...register('description')} />
        <TextAreaField label="Damage or wear" optional rows={2} error={errors.existingDamage?.message} {...register('existingDamage')} />
        <PhotoPicker label="Photos" files={photos} onChange={setPhotos} />
        <FormError error={add.error} />
        <Button type="submit" className="w-full" loading={add.isPending}>Save report</Button>
      </form>
    </Modal>
  );
}
export function ConditionReports({ borrowingId }: { borrowingId: string }) {
  const reports = useConditionReports(borrowingId);
  return (
    <Card>
      <CardTitle>Condition reports</CardTitle>
      <QueryView query={reports}>
        {(rows) => rows.length === 0 ? <p className="text-[15px] text-muted">None yet. The owner can add one before the handover, and the borrower at the return.</p> : (
          <ol className="space-y-5">{rows.map((r) => (
            <li key={r.id} className="border-t border-border pt-5 first:border-0 first:pt-0">
              <div className="flex flex-wrap items-center gap-2"><Badge tone="brand">{r.stage === 'HANDOVER' ? 'Before handover' : 'At return'}</Badge><Badge>{conditionLabels[r.condition]}</Badge></div>
              <p className="mt-3 text-[15px]">{r.description}</p>
              {r.existingDamage && <p className="mt-1.5 text-sm text-muted">Damage or wear: {r.existingDamage}</p>}
              {r.images.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{r.images.map((i, n) => <a key={i.id} href={i.url} target="_blank" rel="noreferrer"><img src={i.url} alt={`Condition photo ${n + 1}`} className="size-20 rounded-lg object-cover" /></a>)}</div>}
              <p className="mt-2 text-[13px] text-muted">{r.author.fullName}, {formatDateTime(r.createdAt)}</p>
            </li>
          ))}</ol>
        )}
      </QueryView>
    </Card>
  );
}
