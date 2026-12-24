import { IdCard } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/Button';
import { TextAreaField } from '@/shared/components/Field';
import { Card, PageHeader } from '@/shared/components/Layout';
import { Modal } from '@/shared/components/Modal';
import { EmptyState, FormError, QueryView } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatInstantDate } from '@/shared/lib/dates';
import type { StudentIdReview } from '@/shared/types/domain';
import { useDecideStudentId, useStudentIdReviews } from '../hooks/useStudent';

export default function StudentIdReviewsPage() {
  useDocumentTitle('Student IDs');
  return (
    <>
      <PageHeader title="Student IDs" description="Compare the photo with the form. The photo is deleted once you decide." />
      <QueryView query={useStudentIdReviews()}>{(rows) => rows.length ? <ul className="space-y-5">{rows.map((r) => <li key={r.user.id}><Review review={r} /></li>)}</ul>
        : <EmptyState icon={<IdCard />} title="No IDs waiting">New student IDs appear here.</EmptyState>}</QueryView>
    </>
  );
}
function Review({ review: r }: { review: StudentIdReview }) {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const decide = useDecideStudentId(() => setDeclining(false));
  const facts = [['Name', r.fullName], ['Student ID', r.studentId], ['Department', r.department], ['Year', r.academicYear], ['Email', r.email], ['Sent', formatInstantDate(r.submittedAt)]];
  return (
    <Card className="grid gap-6 md:grid-cols-[20rem_1fr]">
      {r.photoUrl ? <img src={r.photoUrl} alt={`Student ID card sent by ${r.fullName}`} className="w-full rounded-xl border border-border object-contain" /> : <p className="text-muted">No photo.</p>}
      <div>
        <h2 className="text-xl">{r.fullName}</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{facts.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-0.5 font-medium wrap-anywhere">{v}</dd></div>)}</dl>
        <div className="mt-6 flex flex-wrap gap-2.5"><Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ userId: r.user.id, status: 'VERIFIED' })}>They match, verify</Button><Button size="sm" variant="ghost" disabled={decide.isPending} onClick={() => setDeclining(true)}>Decline</Button></div>
        {!declining && <div className="mt-4"><FormError error={decide.error} /></div>}
      </div>
      {declining && (
        <Modal title={`Decline ${r.fullName}’s ID?`} onClose={() => setDeclining(false)}><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); decide.mutate({ userId: r.user.id, status: 'REJECTED', reason }); }}>
          <TextAreaField label="Reason" rows={3} maxLength={300} hint="The student reads this and can send a new photo." value={reason} onChange={(e) => setReason(e.target.value)} />
          <FormError error={decide.error} /><Button type="submit" className="w-full" disabled={reason.trim().length < 5} loading={decide.isPending}>Decline ID</Button>
        </form></Modal>
      )}
    </Card>
  );
}
