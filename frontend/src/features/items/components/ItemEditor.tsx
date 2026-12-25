import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAreas } from '@/features/areas/hooks/useAreas';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { ApiError } from '@/shared/api/apiClient';
import { Button } from '@/shared/components/Button';
import { SelectField, TextAreaField, TextField } from '@/shared/components/Field';
import { Card, CardTitle } from '@/shared/components/Layout';
import { PhotoPicker } from '@/shared/components/PhotoPicker';
import { FormError } from '@/shared/components/States';
import { useToast } from '@/shared/components/Toast';
import { applyFieldErrors } from '@/shared/lib/fieldErrors';
import { conditionLabels, optionsOf, visibilityLabels } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import type { ItemDetail } from '@/shared/types/domain';
import { useCategories, useRemoveImage, useSaveItem } from '../hooks/useItems';
import { itemSchema, type ItemForm } from '../schemas';
import { AreaChecklist } from './AreaChecklist';

const MAX_PHOTOS = 6;
export function ItemEditor({ item }: { item?: ItemDetail }) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const toast = useToast();
  const categories = useCategories();
  const areas = useAreas();
  const [photos, setPhotos] = useState<File[]>([]);
  const removeImage = useRemoveImage(item?.id ?? '');
  const mine = user.memberships.filter((m) => m.status === 'ACTIVE').map((m) => m.area);
  const { register, control, handleSubmit, watch, setValue, setError, formState: { errors } } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      title: item?.title ?? '', description: item?.description ?? '', instructions: item?.instructions ?? '', categoryId: item?.category.id ?? '', condition: item?.condition,
      areaId: item?.area.id ?? user.primaryArea?.id ?? '', visibility: item?.visibility ?? 'UNIVERSITY', visibleAreaIds: item?.visibleAreas.map((a) => a.id) ?? [], maxBorrowDays: item?.maxBorrowDays ?? 7, pricePerDay: item?.pricePerDay, deposit: item?.deposit ?? 0, purchasePrice: item?.purchasePrice ?? null,
    },
  });
  const save = useSaveItem((saved, photosFailed) => {
    if (photosFailed) toast.error(new ApiError(0, 'PHOTOS_FAILED', 'Your listing is saved, but the photos didn’t upload. Add them again here.'));
    else toast.success(saved.status === 'DRAFT' ? 'Draft saved' : 'Listing saved');
    navigate(photosFailed ? `/items/${saved.id}/edit` : `/items/${saved.id}`);
  });
  const submit = (status: 'DRAFT' | 'AVAILABLE' | undefined) => handleSubmit((body) => save.mutate({ id: item?.id, body, status, photos }, {
    onError: (e) => applyFieldErrors(e, setError, ['title', 'description', 'categoryId', 'condition', 'areaId', 'visibleAreaIds', 'maxBorrowDays', 'pricePerDay', 'deposit', 'purchasePrice']),
  }));
  const visibility = watch('visibility');
  const pricePerDay = watch('pricePerDay');
  const groups = (areas.data ?? []).filter((a) => a.type !== 'UNIVERSITY');
  const editingLive = item && item.status !== 'DRAFT';
  const existing = item?.images ?? [];
  return (
    <form noValidate onSubmit={submit(editingLive ? undefined : 'AVAILABLE')} className="space-y-5">
      <Card>
        <CardTitle>The item</CardTitle>
        <div className="space-y-5">
          <TextField label="Title" placeholder="Canon EOS 200D with lens" error={errors.title?.message} {...register('title')} />
          <TextAreaField label="Description" rows={5} hint="What comes with it, how it works, and any wear or damage." error={errors.description?.message} {...register('description')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField key={categories.data ? 'ready' : 'loading'} label="Category" placeholder="Choose a category" options={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))} error={errors.categoryId?.message} {...register('categoryId')} />
            <SelectField label="Condition" placeholder="Choose the condition" options={optionsOf(conditionLabels)} error={errors.condition?.message} {...register('condition')} />
          </div>
          {existing.length > 0 && <div><p className="mb-1.5 text-sm font-medium">Current photos</p><div className="flex flex-wrap gap-3">{existing.map((image, i) => (
            <div key={image.id} className="relative"><img src={image.url} alt={`Listing photo ${i + 1}`} className="size-24 rounded-xl border border-border object-cover" />
              <button type="button" aria-label={`Delete photo ${i + 1}`} disabled={removeImage.isPending} onClick={() => removeImage.mutate(image.id)} className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-ink text-white"><X size={14} /></button></div>
          ))}</div></div>}
          <PhotoPicker label={existing.length ? 'Add photos' : 'Photos'} files={photos} onChange={setPhotos} max={MAX_PHOTOS - existing.length} />
        </div>
      </Card>
      <Card>
        <CardTitle>Who can see it</CardTitle>
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField label="Listed under" placeholder="Choose a department or club" options={mine.map((a) => ({ value: a.id, label: a.name }))} error={errors.areaId?.message} {...register('areaId', { onChange: () => setValue('visibleAreaIds', []) })} />
            <SelectField label="Visible to" options={optionsOf(visibilityLabels)} {...register('visibility', { onChange: () => setValue('visibleAreaIds', []) })} />
          </div>
          {visibility === 'SELECTED_GROUPS' && <Controller control={control} name="visibleAreaIds" render={({ field }) => (
            <AreaChecklist label="Which departments and clubs?" options={groups} value={field.value} onChange={field.onChange} error={errors.visibleAreaIds?.message} />
          )} />}
        </div>
      </Card>
      <Card>
        <CardTitle>Price and conditions</CardTitle>
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Price per day, in taka" type="number" inputMode="numeric" min={1} hint={pricePerDay > 0 ? `A 3-day loan earns you ${formatMoney(pricePerDay * 3)}.` : 'You can change it later.'} error={errors.pricePerDay?.message} {...register('pricePerDay', { valueAsNumber: true })} />
            <TextField label="Price to buy one new" optional type="number" inputMode="numeric" min={1} hint="Shows borrowers what they save." error={errors.purchasePrice?.message} {...register('purchasePrice', { setValueAs: (v: string | number | null) => (v === '' || v === null ? null : Number(v)) })} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Refundable deposit, in taka" optional type="number" inputMode="numeric" min={0} hint="Covers damage or loss. The borrower gets it back after a good return." error={errors.deposit?.message} {...register('deposit', { setValueAs: (v: string | number) => (v === '' ? 0 : Number(v)) })} />
            <TextField label="Longest loan, in days" type="number" min={1} max={90} error={errors.maxBorrowDays?.message} {...register('maxBorrowDays', { valueAsNumber: true })} />
          </div>
          <TextAreaField label="Instructions" optional hint="How to look after it. Don’t include your address or phone number." error={errors.instructions?.message} {...register('instructions')} />
        </div>
      </Card>
      <FormError error={save.error} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
        {!editingLive && <Button variant="outline" disabled={save.isPending} onClick={() => void submit('DRAFT')()}>Save as draft</Button>}
        <Button type="submit" loading={save.isPending}>{editingLive ? 'Save changes' : 'Publish listing'}</Button>
      </div>
    </form>
  );
}
