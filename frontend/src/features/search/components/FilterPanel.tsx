import type { ReactNode } from 'react';
import { useAreas } from '@/features/areas/hooks/useAreas';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCategories } from '@/features/items/hooks/useItems';
import { Button } from '@/shared/components/Button';
import { CheckboxField, SelectField } from '@/shared/components/Field';
import { areaTypeLabels, conditionLabels, optionsOf } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/money';
import { cn } from '@/shared/utils/cn';
import type { SearchScope } from '../api/searchApi';
import type { useSearchFilters } from '../hooks/useItemSearch';

const Group = ({ title, children }: { title: string; children: ReactNode }) => <fieldset className="border-t border-border pt-5"><legend className="float-left mb-3 w-full text-sm font-medium">{title}</legend><div className="clear-both space-y-2.5">{children}</div></fieldset>;
const scopes: [SearchScope, string][] = [['ALL', 'Everything I can see'], ['NEARBY', 'My area and nearby'], ['PRIMARY', 'Only my community']];

const priceSteps = [50, 100, 200, 300, 500];

export function FilterPanel({ search }: { search: ReturnType<typeof useSearchFilters> }) {
  const { filters, update, clear, activeCount } = search;
  const { user } = useAuth();
  const categories = useCategories();
  const areas = useAreas();
  const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  const areaOptions = (areas.data ?? []).filter((a) => a.type !== 'COUNTRY' && a.type !== 'DIVISION')
    .map((a) => ({ value: a.id, label: a.type === 'CITY' ? `${a.name} (${areaTypeLabels.CITY.toLowerCase()})` : `${a.name}, ${a.path.at(-1)?.name ?? ''}` }));
  return (
    <div className="space-y-6">
      {user?.primaryArea && (
        <Group title="How far to look">
          {scopes.map(([value, label]) => (
            <label key={value} className={cn('flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition', filters.scope === value ? 'border-gold bg-gold/10' : 'border-border hover:border-gold/60')}>
              <input type="radio" name="scope" className="size-4 accent-gold" checked={filters.scope === value} onChange={() => update({ scope: value === 'ALL' ? null : value })} />{label}
            </label>
          ))}
        </Group>
      )}
      <SelectField label="Area" value={filters.areaId} placeholder="Any area" options={areaOptions} onChange={(e) => update({ area: e.target.value })} />
      <SelectField label="Price" value={filters.maxPrice ? String(filters.maxPrice) : ''} placeholder="Any price" options={priceSteps.map((p) => ({ value: String(p), label: `Up to ${formatMoney(p)} a day` }))} onChange={(e) => update({ max: e.target.value })} />
      <CheckboxField label="Available today" checked={filters.available} onChange={(e) => update({ available: e.target.checked ? 'true' : null })} />
      <Group title="Category">{categories.data?.map((c) => <CheckboxField key={c.id} label={c.name} checked={filters.categoryId.includes(c.id)} onChange={() => update({ category: toggle(filters.categoryId, c.id) })} />)}</Group>
      <Group title="Condition">{optionsOf(conditionLabels).map((c) => <CheckboxField key={c.value} label={c.label} checked={filters.condition.includes(c.value)} onChange={() => update({ condition: toggle(filters.condition, c.value) })} />)}</Group>
      {activeCount > 0 && <Button variant="outline" size="sm" className="w-full" onClick={clear}>Clear filters</Button>}
    </div>
  );
}
