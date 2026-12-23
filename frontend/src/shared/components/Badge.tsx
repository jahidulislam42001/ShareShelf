import type { ReactNode } from 'react';
import { borrowingStatusLabels, listingStatusLabels, membershipStatusLabels, reportStatusLabels } from '@/shared/lib/labels';
import type { BorrowingStatus, ListingStatus, MembershipStatus, ReportStatus } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';

export type Tone = 'neutral' | 'gold' | 'success' | 'danger' | 'info';
const tones: Record<Tone, string> = {
  neutral: 'border-border bg-surface-2 text-muted',
  gold: 'border-gold/40 bg-gold/10 text-accent',
  success: 'border-success/30 bg-success/10 text-success',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  info: 'border-info/30 bg-info/10 text-info',
};
export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', tones[tone], className)}>{children}</span>;
}

const borrowingTones: Record<BorrowingStatus, Tone> = {
  PENDING: 'gold', APPROVED: 'info', REJECTED: 'neutral', CANCELLED: 'neutral', HANDOVER_PENDING: 'info',
  BORROWED: 'success', RETURN_REQUESTED: 'gold', RETURNED: 'neutral', DISPUTED: 'danger',
};
export function BorrowingBadge({ status, overdue }: { status: BorrowingStatus; overdue?: boolean }) {
  if (overdue) return <Badge tone="danger">Overdue</Badge>;
  return <Badge tone={borrowingTones[status]}>{borrowingStatusLabels[status]}</Badge>;
}
const listingTones: Record<ListingStatus, Tone> = { DRAFT: 'neutral', AVAILABLE: 'success', PAUSED: 'gold', ARCHIVED: 'neutral' };
export const ListingBadge = ({ status }: { status: ListingStatus }) => <Badge tone={listingTones[status]}>{listingStatusLabels[status]}</Badge>;
const reportTones: Record<ReportStatus, Tone> = { PENDING: 'gold', UNDER_REVIEW: 'info', RESOLVED: 'success', DISMISSED: 'neutral', ESCALATED: 'danger' };
export const ReportBadge = ({ status }: { status: ReportStatus }) => <Badge tone={reportTones[status]}>{reportStatusLabels[status]}</Badge>;
const membershipTones: Record<MembershipStatus, Tone> = { PENDING: 'gold', ACTIVE: 'success', REJECTED: 'neutral', SUSPENDED: 'danger' };
export const MembershipBadge = ({ status }: { status: MembershipStatus }) => <Badge tone={membershipTones[status]}>{membershipStatusLabels[status]}</Badge>;
