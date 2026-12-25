import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Badge, MembershipBadge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { TextAreaField } from '@/shared/components/Field';
import { ConfirmDialog, Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';
import type { Community } from '@/shared/types/domain';
import { useJoinCommunity, useLeaveCommunity, useMakePrimary, useRequestMembership } from '../hooks/useCommunities';

type Props = { community: Pick<Community, 'id' | 'name' | 'joinPolicy' | 'myMembership'>; size?: 'sm' | 'md' };
/** Every membership step for one community: join, ask to join, make primary and leave. */
export function MembershipActions({ community, size = 'sm' }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<'request' | 'leave'>();
  const [message, setMessage] = useState('');
  const close = () => setDialog(undefined);
  const join = useJoinCommunity();
  const request = useRequestMembership(close);
  const leave = useLeaveCommunity(close);
  const primary = useMakePrimary();
  const mine = community.myMembership;
  if (user && !user.student) return null; // Groups are for students.

  let actions;
  if (!mine || mine.status === 'REJECTED') {
    const start = () => { if (!user) navigate('/login', { state: { from: `/communities/${community.id}` } }); else if (community.joinPolicy === 'OPEN') join.mutate(community.id); else setDialog('request'); };
    actions = <Button size={size} loading={join.isPending} onClick={start}>{community.joinPolicy === 'OPEN' ? 'Join' : 'Ask to join'}</Button>;
  } else if (mine.status === 'ACTIVE') {
    actions = <>
      {mine.type === 'PRIMARY' ? <Badge tone="brand">Your main group</Badge> : <Button size={size} variant="outline" loading={primary.isPending} onClick={() => primary.mutate(community.id)}>Make main group</Button>}
      <Button size={size} variant="ghost" onClick={() => setDialog('leave')}>Leave</Button>
    </>;
  } else actions = <><MembershipBadge status={mine.status} />{mine.status === 'PENDING' && <Button size={size} variant="ghost" onClick={() => setDialog('leave')}>Withdraw</Button>}</>;

  return (
    <div className="relative z-10 flex flex-wrap items-center gap-2">
      {actions}
      {dialog === 'request' && (
        <Modal title={`Ask to join ${community.name}`} onClose={close}>
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); request.mutate({ id: community.id, message }); }}>
            <TextAreaField label="Message to the moderator" optional maxLength={500} hint="Say why you’d like to join." value={message} onChange={(e) => setMessage(e.target.value)} />
            <FormError error={request.error} />
            <Button type="submit" loading={request.isPending} className="w-full">Send request</Button>
          </form>
        </Modal>
      )}
      {dialog === 'leave' && <ConfirmDialog title={mine?.status === 'PENDING' ? 'Withdraw your request?' : `Leave ${community.name}?`} confirmLabel={mine?.status === 'PENDING' ? 'Withdraw request' : 'Leave'} danger loading={leave.isPending} error={leave.error} onClose={close} onConfirm={() => leave.mutate(community.id)}>
        <p>You’ll no longer see items shared only with this group.</p></ConfirmDialog>}
    </div>
  );
}
