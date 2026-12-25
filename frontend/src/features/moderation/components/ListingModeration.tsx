import { useState } from 'react';
import { ReasonDialog } from '@/features/borrowing/components/ReasonDialog';
import { Button } from '@/shared/components/Button';
import type { ListingStatus } from '@/shared/types/domain';
import { useRestoreListing, useTakeDownListing } from '../hooks/useModeration';

/** Takes a listing off the site, or puts it back. For moderators of its group and administrators. */
export function ListingModeration({ id, title, status }: { id: string; title: string; status: ListingStatus }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const takeDown = useTakeDownListing(close);
  const restore = useRestoreListing();
  if (status === 'REMOVED') return <Button size="sm" variant="outline" loading={restore.isPending} onClick={() => restore.mutate(id)}>Put back</Button>;
  return (
    <>
      <Button size="sm" variant="danger" onClick={() => { takeDown.reset(); setOpen(true); }}>Take down</Button>
      {open && <ReasonDialog title={`Take down ${title}?`} intro="Nobody can find or request it anymore. Loans that already started go on. The owner reads your reason." label="Reason" minLength={5} submitLabel="Take down listing" loading={takeDown.isPending} error={takeDown.error} onSubmit={(reason) => takeDown.mutate({ id, reason })} onClose={close} />}
    </>
  );
}
