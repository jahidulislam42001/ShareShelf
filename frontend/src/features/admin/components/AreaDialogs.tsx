import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AreaChecklist } from '@/features/items/components/AreaChecklist';
import { Button } from '@/shared/components/Button';
import { SelectField, TextAreaField, TextField } from '@/shared/components/Field';
import { Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';
import { applyFieldErrors } from '@/shared/lib/fieldErrors';
import { areaTypeLabels, optionsOf } from '@/shared/lib/labels';
import type { AreaType } from '@/shared/types/domain';
import { useMergeArea, useSaveArea } from '../hooks/useAdmin';
import { areaSchema, type AreaForm } from '../schemas';
import type { AdminArea } from '../types';

const levels = Object.keys(areaTypeLabels) as AreaType[];
export function AreaDialog({ area, parent, areas, onClose }: { area?: AdminArea; parent?: AdminArea; areas: AdminArea[]; onClose: () => void }) {
  const [neighborIds, setNeighborIds] = useState(area?.neighborIds ?? []);
  const childType = parent ? (levels[levels.indexOf(parent.type) + 1] ?? 'NEIGHBORHOOD') : 'COUNTRY';
  const { register, handleSubmit, watch, setValue, setError, formState: { errors } } = useForm<AreaForm>({
    resolver: zodResolver(areaSchema),
    defaultValues: {
      name: area?.name ?? '', type: area?.type ?? childType, parentId: area ? (area.parentId ?? '') : (parent?.id ?? ''), description: area?.description ?? '', joinPolicy: area?.joinPolicy ?? 'OPEN',
      rules: area?.rules.join('\n') ?? '', latitude: area?.centroid ? String(area.centroid.latitude) : '', longitude: area?.centroid ? String(area.centroid.longitude) : '',
    },
  });
  const save = useSaveArea(onClose);
  const type = watch('type');
  const parents = areas.filter((a) => levels.indexOf(a.type) < levels.indexOf(type) && a.id !== area?.id);
  const joinable = type === 'NEIGHBORHOOD' || type === 'RESIDENTIAL_AREA';
  const submit = handleSubmit(({ rules, latitude, longitude, parentId, ...v }) => save.mutate({
    id: area?.id, neighborIds, body: { ...v, parentId: parentId || null, rules: rules.split('\n').map((r) => r.trim()).filter(Boolean), latitude: latitude === '' ? null : Number(latitude), longitude: longitude === '' ? null : Number(longitude) },
  }, { onError: (e) => applyFieldErrors(e, setError, ['name', 'type', 'parentId']) }));
  return (
    <Modal title={area ? `Edit ${area.name}` : 'Add an area'} onClose={onClose}><form noValidate className="space-y-5" onSubmit={submit}>
      <TextField label="Name" error={errors.name?.message} {...register('name')} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Kind of area" options={optionsOf(areaTypeLabels)} {...register('type', { onChange: () => setValue('parentId', '') })} />
        {type !== 'COUNTRY' && <SelectField key={type} label="Inside" placeholder="Choose a parent" options={parents.map((a) => ({ value: a.id, label: a.name }))} error={errors.parentId?.message} {...register('parentId')} />}
      </div>
      <TextAreaField label="Description" optional rows={2} error={errors.description?.message} {...register('description')} />
      {joinable && <>
        <SelectField label="Joining" options={[{ value: 'OPEN', label: 'Anyone can join' }, { value: 'APPROVAL_REQUIRED', label: 'A moderator approves' }]} {...register('joinPolicy')} />
        <TextAreaField label="Community rules" optional rows={3} hint="One rule per line." {...register('rules')} />
        <AreaChecklist label="Neighbouring areas" options={areas.filter((a) => a.id !== area?.id && a.active && a.type === type)} value={neighborIds} onChange={setNeighborIds} />
      </>}
      <div className="grid gap-5 sm:grid-cols-2"><TextField label="Approximate latitude" optional inputMode="decimal" error={errors.latitude?.message} {...register('latitude')} /><TextField label="Approximate longitude" optional inputMode="decimal" error={errors.longitude?.message} {...register('longitude')} /></div>
      <FormError error={save.error} /><Button type="submit" className="w-full" loading={save.isPending}>Save area</Button>
    </form></Modal>
  );
}
export function MergeDialog({ area, areas, onClose }: { area: AdminArea; areas: AdminArea[]; onClose: () => void }) {
  const [target, setTarget] = useState('');
  const merge = useMergeArea(onClose);
  return (
    <Modal title={`Merge ${area.name}`} onClose={onClose}><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); merge.mutate({ id: area.id, targetId: target }); }}>
      <p className="text-[15px] text-muted">Members, listings and smaller areas move to the area you keep. {area.name} is then removed. This can’t be undone.</p>
      <SelectField label="Area to keep" placeholder="Choose an area" value={target} onChange={(e) => setTarget(e.target.value)} options={areas.filter((a) => a.type === area.type && a.id !== area.id).map((a) => ({ value: a.id, label: [...a.path.slice(-1).map((p) => p.name), a.name].join(' › ') }))} />
      <FormError error={merge.error} /><Button type="submit" variant="danger" className="w-full" disabled={!target} loading={merge.isPending}>Merge areas</Button>
    </form></Modal>
  );
}
