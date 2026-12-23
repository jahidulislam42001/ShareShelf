import { useMemo } from 'react';
import { SelectField } from '@/shared/components/Field';
import { FormError, Skeleton } from '@/shared/components/States';
import type { Area, AreaType } from '@/shared/types/domain';
import { useAreas } from '../hooks/useAreas';

interface Props { value: string; onChange: (areaId: string) => void; error?: string; /** Kinds of area that count as a final answer. */ selectable: AreaType[] }

/** Walks down the geography one level at a time. Levels come from the data, so any country's structure works. */
export function AreaCascade({ value, onChange, error, selectable }: Props) {
  const { data: areas, error: loadError, isPending } = useAreas();
  const byId = useMemo(() => new Map(areas?.map((a) => [a.id, a])), [areas]);
  if (isPending) return <Skeleton className="h-20" />;
  if (!areas) return <FormError error={loadError} />;

  const chain: Area[] = [];
  for (let area = byId.get(value); area; area = area.parentId ? byId.get(area.parentId) : undefined) chain.unshift(area);
  const levels = [null, ...chain.map((a) => a.id)].map((parentId, i) => ({ options: areas.filter((a) => a.parentId === parentId), selected: chain[i]?.id ?? '', parentId })).filter((l) => l.options.length);
  const chosen = chain.at(-1);
  const complete = !!chosen && selectable.includes(chosen.type);
  const title = (type?: AreaType) => ({ COUNTRY: 'Country', DIVISION: 'Division or state', CITY: 'City', RESIDENTIAL_AREA: 'Residential area', NEIGHBORHOOD: 'Neighbourhood' })[type ?? 'COUNTRY'];
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {levels.map(({ options, selected, parentId }, i) => (
          <SelectField key={parentId ?? 'root'} label={title(options[0]?.type)} value={selected} placeholder={complete && i === levels.length - 1 ? 'Any (optional)' : 'Choose'}
            options={options.map((o) => ({ value: o.id, label: o.name }))} onChange={(e) => onChange(e.target.value || (parentId ?? ''))} />
        ))}
      </div>
      {error && !complete && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      {chosen && !complete && !error && <p className="text-[13px] text-muted">Keep going until you reach your residential area or neighbourhood.</p>}
    </div>
  );
}
