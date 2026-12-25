import { useParams } from 'react-router-dom';
import { ForbiddenPage } from '@/app/pages';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { VerifiedOnly } from '@/features/student/components/VerificationSteps';
import { PageHeader } from '@/shared/components/Layout';
import { QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ItemEditor } from '../components/ItemEditor';
import { useItem } from '../hooks/useItems';

export function NewItemPage() {
  useDocumentTitle('List an item');
  const user = useCurrentUser();
  return <div className="mx-auto max-w-3xl"><PageHeader title="List an item" description="You set the price and approve every request. Borrowers pay through ShareShelf before you meet." /><VerifiedOnly user={user} action="list an item"><ItemEditor /></VerifiedOnly></div>;
}
export function EditItemPage() {
  useDocumentTitle('Edit listing');
  const { id = '' } = useParams();
  const user = useCurrentUser();
  return <QueryView query={useItem(id)}>{(item) => item.owner.id === user.id && item.status !== 'REMOVED' ? <div className="mx-auto max-w-3xl"><PageHeader title="Edit listing" /><ItemEditor key={item.id} item={item} /></div> : <ForbiddenPage />}</QueryView>;
}
