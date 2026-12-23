import { useState } from 'react';
import { Button } from '@/shared/components/Button';
import { TextAreaField } from '@/shared/components/Field';
import { Modal } from '@/shared/components/Modal';
import { StarInput } from '@/shared/components/Stars';
import { FormError } from '@/shared/components/States';
import { useCreateReview } from '../hooks/useReviews';

const criteria = [['reliability', 'Reliability'], ['communication', 'Communication'], ['itemCondition', 'Care for the item'], ['overall', 'Overall experience']] as const;
const empty = { reliability: 0, communication: 0, itemCondition: 0, overall: 0, comment: '' };
export function ReviewDialog({ borrowingId, name, onClose }: { borrowingId: string; name: string; onClose: () => void }) {
  const [review, setReview] = useState(empty);
  const [submitted, setSubmitted] = useState(false);
  const create = useCreateReview(borrowingId, onClose);
  const complete = criteria.every(([key]) => review[key] > 0);
  return (
    <Modal title={`Review ${name}`} onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); if (complete) create.mutate(review); }}>
        <p className="text-sm text-muted">Reviews are public and can’t be edited. You can write one per borrowing.</p>
        {criteria.map(([key, label]) => <StarInput key={key} label={label} value={review[key]} onChange={(n) => setReview((r) => ({ ...r, [key]: n }))} error={submitted && !review[key] ? 'Choose 1 to 5 stars.' : undefined} />)}
        <TextAreaField label="Comment" optional rows={3} maxLength={600} value={review.comment} onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))} />
        <FormError error={create.error} />
        <Button type="submit" className="w-full" loading={create.isPending}>Publish review</Button>
      </form>
    </Modal>
  );
}
