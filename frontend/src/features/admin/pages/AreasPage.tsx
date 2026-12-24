import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/Layout';
import { QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { areaTypeLabels } from '@/shared/lib/labels';
import { cn } from '@/shared/utils/cn';
import { AreaDialog, MergeDialog } from '../components/AreaDialogs';
import { useAdminAreas, useToggleArea } from '../hooks/useAdmin';
import type { AdminArea } from '../types';

type Dialog = { kind: 'add'; parent?: AdminArea } | { kind: 'edit' | 'merge'; area: AdminArea };
export default function AreasPage() {
  useDocumentTitle('Areas');
  const query = useAdminAreas();
  const toggle = useToggleArea();
  const [dialog, setDialog] = useState<Dialog>();
  const close = () => setDialog(undefined);
  const branch = (areas: AdminArea[], parentId: string | null, depth = 0): React.ReactNode => {
    const rows = areas.filter((a) => a.parentId === parentId);
    if (!rows.length) return null;
    return <ul className={cn(depth > 0 && 'ml-3 border-l border-border pl-3 sm:ml-5 sm:pl-5')}>{rows.map((a) => (
      <li key={a.id}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2.5">
          <span className={cn('font-semibold text-lg', !a.active && 'text-muted line-through')}>{a.name}</span><span className="text-[13px] text-muted">{areaTypeLabels[a.type]}</span>
          {!a.active && <Badge>Inactive</Badge>}{a.joinPolicy === 'APPROVAL_REQUIRED' && <Badge tone="gold">Approval needed</Badge>}
          <span className="ml-auto flex flex-wrap">
            {a.type !== 'NEIGHBORHOOD' && <Button size="sm" variant="ghost" aria-label={`Add an area inside ${a.name}`} onClick={() => setDialog({ kind: 'add', parent: a })}>Add inside</Button>}
            <Button size="sm" variant="ghost" aria-label={`Edit ${a.name}`} onClick={() => setDialog({ kind: 'edit', area: a })}>Edit</Button>
            <Button size="sm" variant="ghost" aria-label={`Merge ${a.name}`} onClick={() => setDialog({ kind: 'merge', area: a })}>Merge</Button>
            <Button size="sm" variant="ghost" aria-label={`${a.active ? 'Deactivate' : 'Activate'} ${a.name}`} disabled={toggle.isPending} onClick={() => toggle.mutate({ id: a.id, active: !a.active })}>{a.active ? 'Deactivate' : 'Activate'}</Button>
          </span>
        </div>
        {branch(areas, a.id, depth + 1)}
      </li>
    ))}</ul>;
  };
  return (
    <>
      <PageHeader title="Areas" description="The geography behind every community. Each area sits inside a larger one." action={<Button icon={<Plus size={16} />} onClick={() => setDialog({ kind: 'add' })}>Add a country</Button>} />
      <QueryView query={query}>{(areas) => <>
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">{branch(areas, null)}</div>
        {dialog?.kind === 'add' && <AreaDialog parent={dialog.parent} areas={areas} onClose={close} />}
        {dialog?.kind === 'edit' && <AreaDialog area={dialog.area} areas={areas} onClose={close} />}
        {dialog?.kind === 'merge' && <MergeDialog area={dialog.area} areas={areas} onClose={close} />}
      </>}</QueryView>
    </>
  );
}
