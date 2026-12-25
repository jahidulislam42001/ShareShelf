import { EyeOff, HandCoins, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { Badge, type Tone } from '@/shared/components/Badge';
import { Button, ButtonLink } from '@/shared/components/Button';
import { Card, CardTitle, PageHeader } from '@/shared/components/Layout';
import { PhotoPicker } from '@/shared/components/PhotoPicker';
import { EmptyState, FormError } from '@/shared/components/States';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { env } from '@/shared/lib/env';
import { studentIdStatusLabels } from '@/shared/lib/labels';
import type { StudentIdStatus } from '@/shared/types/domain';
import { StudentIdCard } from '../components/StudentIdCard';
import { useSubmitStudentId } from '../hooks/useStudent';

const tones: Record<StudentIdStatus, Tone> = { MISSING: 'neutral', PENDING: 'brand', VERIFIED: 'success', REJECTED: 'danger' };
const privacy = [
  { icon: <HandCoins size={18} />, text: 'When an owner approves your request, they see your name, student ID, department and year. They see it until the loan ends.' },
  { icon: <EyeOff size={18} />, text: 'Your public profile only says that you’re a verified student. Your ID number isn’t there.' },
  { icon: <Trash2 size={18} />, text: 'Only an administrator sees the photo. It’s deleted once they decide.' },
];
export default function StudentIdPage() {
  useDocumentTitle('Student ID');
  const { student, avatarUrl } = useCurrentUser();
  const [photo, setPhoto] = useState<File[]>([]);
  const send = useSubmitStudentId();
  if (!student) return <EmptyState title="This is an admin account">Only student accounts have a student ID.</EmptyState>;
  const canSend = student.status === 'MISSING' || student.status === 'REJECTED';
  return (
    <>
      <PageHeader title="Student ID" description="Every member is a checked student, so owners know who has their things." />
      <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
        <StudentIdCard identity={student} photoUrl={avatarUrl} status={student.status === 'VERIFIED' ? 'VERIFIED' : null} />
        <div className="space-y-5">
          <Card>
            <CardTitle action={<Badge tone={tones[student.status]}>{studentIdStatusLabels[student.status]}</Badge>}>{student.status === 'VERIFIED' ? 'You’re all set' : student.status === 'PENDING' ? 'We’re checking it' : 'Send a photo of your card'}</CardTitle>
            {student.status === 'VERIFIED' && <><p className="text-[15px] text-muted">You can list items and send requests.</p><div className="mt-5 flex flex-wrap gap-3"><ButtonLink to="/items/new">List an item</ButtonLink><ButtonLink to="/browse" variant="outline">Browse items</ButtonLink></div></>}
            {student.status === 'PENDING' && <p className="text-[15px] text-muted">An administrator compares the photo with the details on the left. You’ll get a notification.</p>}
            {canSend && (
              <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (photo[0]) send.mutate(photo[0]); }}>
                {student.rejectionReason && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">Last time: {student.rejectionReason}</p>}
                <p className="text-[15px] text-muted">Take a clear photo of the front. Your name and ID number must be readable and match the details on the left.</p>
                {env.useMocks && <p className="rounded-xl bg-brand/10 px-4 py-3 text-sm">This is a demo. Please use any picture, not your real ID card.</p>}
                <PhotoPicker label="Photo of your student ID" files={photo} onChange={setPhoto} max={1} hint="JPEG, PNG or WebP, up to 5 MB." />
                <FormError error={send.error} />
                <Button type="submit" disabled={!photo.length} loading={send.isPending}>Send for checking</Button>
              </form>
            )}
          </Card>
          <Card><CardTitle>Who sees what</CardTitle><ul className="space-y-4 text-[15px] leading-relaxed">{privacy.map((p) => <li key={p.text} className="flex gap-3"><span className="mt-0.5 shrink-0 text-accent">{p.icon}</span>{p.text}</li>)}</ul></Card>
        </div>
      </div>
    </>
  );
}
