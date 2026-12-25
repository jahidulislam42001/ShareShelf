import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useAreas } from '@/features/areas/hooks/useAreas';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { MembershipActions } from '@/features/communities/components/MembershipActions';
import { AreaChecklist } from '@/features/items/components/AreaChecklist';
import { Avatar } from '@/shared/components/Avatar';
import { Badge } from '@/shared/components/Badge';
import { Button, ButtonLink } from '@/shared/components/Button';
import { PasswordField, TextAreaField, TextField } from '@/shared/components/Field';
import { Card, CardTitle, PageHeader } from '@/shared/components/Layout';
import { EmptyState, FormError, QueryView } from '@/shared/components/States';
import { Tabs } from '@/shared/components/Tabs';
import { useToast } from '@/shared/components/Toast';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { applyFieldErrors } from '@/shared/lib/fieldErrors';
import { validateImage } from '@/shared/lib/images';
import { ApiError } from '@/shared/api/apiClient';
import { useBlocks, useChangePassword, useSetAvatar, useUnblockUser, useUpdateProfile } from '../hooks/useProfile';
import { passwordChangeSchema, profileSchema, type PasswordChangeForm, type ProfileForm } from '../schemas';

type Section = 'details' | 'communities' | 'security' | 'blocked';
export default function ProfilePage() {
  useDocumentTitle('Your profile');
  const user = useCurrentUser();
  const [section, setSection] = useState<Section>('details');
  // Groups, blocking and a public profile are for students.
  const student = !!user.student;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Your profile" action={student && <div className="flex flex-wrap gap-2.5"><ButtonLink variant="outline" size="sm" to="/student-id">Student ID</ButtonLink><ButtonLink variant="outline" size="sm" to={`/users/${user.id}`}>See public profile</ButtonLink></div>} />
      <Tabs label="Profile sections" value={section} onChange={setSection} items={[{ value: 'details', label: 'Details' }, ...(student ? [{ value: 'communities' as const, label: 'Departments and clubs' }] : []), { value: 'security', label: 'Password' }, ...(student ? [{ value: 'blocked' as const, label: 'Blocked people' }] : [])]} />
      {section === 'details' && <Details />}
      {section === 'communities' && <Communities />}
      {section === 'security' && <Password />}
      {section === 'blocked' && <Blocked />}
    </div>
  );
}
function Details() {
  const user = useCurrentUser();
  const toast = useToast();
  const update = useUpdateProfile();
  const avatar = useSetAvatar();
  const { register, handleSubmit, setError, formState: { errors, isDirty } } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema), values: { fullName: user.fullName, bio: user.bio, phone: user.phone ?? '' } });
  const nameLocked = user.student?.status === 'VERIFIED' || user.student?.status === 'PENDING';
  const choose = (file?: File) => {
    if (!file) return;
    const problem = validateImage(file);
    if (problem) toast.error(new ApiError(0, 'INVALID_IMAGE', problem)); else avatar.mutate(file);
  };
  return (
    <Card>
      <div className="mb-7 flex items-center gap-5"><Avatar name={user.fullName} url={user.avatarUrl} size="lg" />
        <label className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-border px-4 text-[13px] font-semibold hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-brand">{avatar.isPending ? 'Uploading' : 'Change photo'}<input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => choose(e.target.files?.[0])} /></label></div>
      <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => update.mutate(v, { onError: (e) => applyFieldErrors(e, setError, ['fullName', 'bio', 'phone']) }))}>
        <TextField label="Full name" readOnly={nameLocked} hint={nameLocked ? 'Checked against your student ID, so it can’t be changed.' : undefined} error={errors.fullName?.message} {...register('fullName')} />
        <TextAreaField label="About you" optional rows={3} hint="Shown on your public profile." error={errors.bio?.message} {...register('bio')} />
        <TextField label="Email" value={user.email} readOnly disabled hint={user.emailVerified ? 'Confirmed. Other students never see it.' : 'Not confirmed yet.'} />
        <TextField label="Phone" optional type="tel" autoComplete="tel" hint="Private. Other students never see it." error={errors.phone?.message} {...register('phone')} />
        <FormError error={update.error} />
        <Button type="submit" disabled={!isDirty} loading={update.isPending}>Save changes</Button>
      </form>
    </Card>
  );
}
/** A membership can only be waiting or declined where approval is needed, so asking again is always a request. */
function Communities() {
  const user = useCurrentUser();
  const areas = useAreas();
  const update = useUpdateProfile();
  const [preferred, setPreferred] = useState(user.preferredAreaIds);
  const mine = user.memberships.map((m) => m.area.id);
  const options = (areas.data ?? []).filter((a) => a.type !== 'UNIVERSITY' && !mine.includes(a.id));
  return (
    <div className="space-y-5">
      <Card>
        <CardTitle action={<ButtonLink to="/communities" variant="outline" size="sm">Find more</ButtonLink>}>Your groups</CardTitle>
        <ul className="divide-y divide-border">{user.memberships.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><Link to={`/communities/${m.area.id}`} className="font-semibold text-lg hover:text-accent">{m.area.name}</Link>
            <MembershipActions community={{ id: m.area.id, name: m.area.name, joinPolicy: 'APPROVAL_REQUIRED', myMembership: { status: m.status, type: m.type } }} /></li>
        ))}</ul>
        {user.memberships.length === 0 && <p className="text-muted">You haven’t joined a department or club yet.</p>}
      </Card>
      <Card>
        <CardTitle>Other departments you like</CardTitle>
        <p className="mb-5 text-sm text-muted">Their items rank higher in your results. You don’t need to be a member.</p>
        <AreaChecklist label="Departments and clubs" options={options} value={preferred} onChange={setPreferred} />
        <div className="mt-6 space-y-4"><FormError error={update.error} /><Button loading={update.isPending} onClick={() => update.mutate({ preferredAreaIds: preferred })}>Save</Button></div>
      </Card>
    </div>
  );
}
function Password() {
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<PasswordChangeForm>({ resolver: zodResolver(passwordChangeSchema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });
  const change = useChangePassword(() => reset());
  return (
    <Card><form noValidate className="space-y-5" onSubmit={handleSubmit(({ confirmPassword: _c, ...v }) => change.mutate(v, { onError: (e) => applyFieldErrors(e, setError, ['currentPassword', 'newPassword']) }))}>
      <PasswordField label="Current password" autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
      <PasswordField label="New password" autoComplete="new-password" hint="At least 8 characters with a letter and a number." error={errors.newPassword?.message} {...register('newPassword')} />
      <PasswordField label="Repeat new password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
      <FormError error={change.error} />
      <Button type="submit" loading={change.isPending}>Change password</Button>
    </form></Card>
  );
}
function Blocked() {
  const unblock = useUnblockUser();
  return <QueryView query={useBlocks()}>{(people) => people.length ? <Card><ul className="divide-y divide-border">{people.map((p) => <li key={p.id} className="flex items-center gap-4 py-3"><Avatar name={p.fullName} url={p.avatarUrl} /><span className="flex-1 font-medium">{p.fullName}</span><Badge>Blocked</Badge><Button variant="outline" size="sm" disabled={unblock.isPending} onClick={() => unblock.mutate(p.id)}>Unblock</Button></li>)}</ul></Card> : <EmptyState title="You haven’t blocked anyone">Blocked people can’t see your listings or send you requests.</EmptyState>}</QueryView>;
}
