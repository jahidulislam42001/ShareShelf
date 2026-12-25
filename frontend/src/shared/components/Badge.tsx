import type { ReactNode } from 'react';
import { borrowingStatusLabels, listingStatusLabels, membershipStatusLabels, reportStatusLabels } from '@/shared/lib/labels';
import type { BorrowingStatus, BorrowingSummary, ListingStatus, MembershipStatus, ReportStatus } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';

export type Tone = 'neutral' | 'brand' | 'success' | 'danger' | 'info';
const tones: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-muted',
  brand: 'bg-brand/10 text-accent',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-info/10 text-info',
};
export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold before:size-1.5 before:rounded-full before:bg-current whitespace-nowrap', tones[tone], className)}>{children}</span>;
}

const borrowingTones: Record<BorrowingStatus, Tone> = {
  PENDING: 'brand', APPROVED: 'info', REJECTED: 'neutral', CANCELLED: 'neutral', HANDOVER_PENDING: 'info',
  BORROWED: 'success', RETURN_REQUESTED: 'brand', RETURNED: 'neutral', DISPUTED: 'danger',
};
export function BorrowingBadge({ borrowing: { status, overdue, payment } }: { borrowing: Pick<BorrowingSummary, 'status' | 'overdue' | 'payment'> }) {
  if (overdue) return <Badge tone="danger">Overdue</Badge>;
  if (status === 'APPROVED') return payment ? <Badge tone="success">Paid</Badge> : <Badge tone="brand">Waiting for payment</Badge>;
  return <Badge tone={borrowingTones[status]}>{borrowingStatusLabels[status]}</Badge>;
}
const listingTones: Record<ListingStatus, Tone> = { DRAFT: 'neutral', AVAILABLE: 'success', PAUSED: 'brand', ARCHIVED: 'neutral', REMOVED: 'danger' };
export const ListingBadge = ({ status }: { status: ListingStatus }) => <Badge tone={listingTones[status]}>{listingStatusLabels[status]}</Badge>;
const reportTones: Record<ReportStatus, Tone> = { PENDING: 'brand', UNDER_REVIEW: 'info', RESOLVED: 'success', DISMISSED: 'neutral', ESCALATED: 'danger' };
export const ReportBadge = ({ status }: { status: ReportStatus }) => <Badge tone={reportTones[status]}>{reportStatusLabels[status]}</Badge>;
const membershipTones: Record<MembershipStatus, Tone> = { PENDING: 'brand', ACTIVE: 'success', REJECTED: 'neutral', SUSPENDED: 'danger' };
export const MembershipBadge = ({ status }: { status: MembershipStatus }) => <Badge tone={membershipTones[status]}>{membershipStatusLabels[status]}</Badge>;
