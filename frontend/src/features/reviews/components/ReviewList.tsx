import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pagination } from '@/shared/components/Pagination';
import { Rating } from '@/shared/components/Stars';
import { QueryView } from '@/shared/components/States';
import { formatInstantDate } from '@/shared/lib/dates';
import { useUserReviews } from '../hooks/useReviews';

export function ReviewList({ userId }: { userId: string }) {
  const [page, setPage] = useState(0);
  return (
    <QueryView query={useUserReviews(userId, page)}>
      {(data) => data.content.length === 0 ? <p className="text-[15px] text-muted">No reviews yet. They appear after a completed borrowing.</p> : (
        <><ul className="divide-y divide-border">{data.content.map((r) => (
          <li key={r.id} className="py-5 first:pt-0">
            <div className="flex flex-wrap items-center justify-between gap-2"><Link to={`/users/${r.author.id}`} className="font-medium hover:text-accent">{r.author.fullName}</Link><Rating value={r.overall} /></div>
            {r.comment && <p className="mt-2 font-semibold text-lg leading-relaxed">“{r.comment}”</p>}
            <p className="mt-2 text-[13px] text-muted">{r.reviewedAs === 'OWNER' ? 'As the owner of' : 'As the borrower of'} {r.itemTitle}, {formatInstantDate(r.createdAt)}. Reliability {r.reliability}, communication {r.communication}, care {r.itemCondition}.</p>
          </li>
        ))}</ul><Pagination page={data} onChange={setPage} /></>
      )}
    </QueryView>
  );
}
