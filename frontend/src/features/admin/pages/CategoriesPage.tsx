import { useState, type FormEvent } from 'react';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { TextField } from '@/shared/components/Field';
import { Card, PageHeader } from '@/shared/components/Layout';
import { FormError, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import type { Category } from '@/shared/types/domain';
import { plural } from '@/shared/utils/plural';
import { useAdminCategories, useCreateCategory, useUpdateCategory } from '../hooks/useAdmin';

function Row({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const update = useUpdateCategory();
  if (editing) return (
    <form className="flex flex-wrap items-end gap-3 py-3" onSubmit={(e) => { e.preventDefault(); update.mutate({ id: category.id, name }, { onSuccess: () => setEditing(false) }); }}>
      <TextField className="min-w-52 flex-1" label="Name" value={name} autoFocus onChange={(e) => setName(e.target.value)} /><Button type="submit" loading={update.isPending}>Save</Button><Button variant="ghost" onClick={() => { setEditing(false); setName(category.name); }}>Cancel</Button>
    </form>
  );
  return (
    <div className="flex flex-wrap items-center gap-3 py-3"><span className="min-w-52 flex-1 font-medium">{category.name}<span className="block text-sm font-normal text-muted">{plural(category.itemCount, 'available item')}</span></span>
      {!category.active && <Badge>Hidden</Badge>}
      <Button size="sm" variant="ghost" aria-label={`Rename ${category.name}`} onClick={() => setEditing(true)}>Rename</Button>
      <Button size="sm" variant="ghost" aria-label={`${category.active ? 'Hide' : 'Show'} ${category.name}`} disabled={update.isPending} onClick={() => update.mutate({ id: category.id, active: !category.active })}>{category.active ? 'Hide' : 'Show'}</Button></div>
  );
}
export default function CategoriesPage() {
  useDocumentTitle('Categories');
  const [name, setName] = useState('');
  const create = useCreateCategory(() => setName(''));
  const submit = (e: FormEvent) => { e.preventDefault(); create.mutate(name); };
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Categories" description="A hidden category can’t be chosen for new listings. Existing listings keep it." />
      <Card className="mb-6"><form className="space-y-4" onSubmit={submit}><div className="flex flex-wrap items-end gap-3"><TextField className="min-w-52 flex-1" label="New category" value={name} onChange={(e) => setName(e.target.value)} /><Button type="submit" disabled={name.trim().length < 2} loading={create.isPending}>Add category</Button></div><FormError error={create.error} /></form></Card>
      <QueryView query={useAdminCategories()}>{(rows) => <Card className="divide-y divide-border">{rows.map((c) => <Row key={c.id} category={c} />)}</Card>}</QueryView>
    </div>
  );
}
