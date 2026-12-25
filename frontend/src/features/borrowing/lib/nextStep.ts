import { formatDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import type { BorrowingDetail } from '@/shared/types/domain';
import type { SimpleAction } from '../api/borrowingApi';

export type Step = SimpleAction | 'reject' | 'pay' | 'plan-handover' | 'replan-handover' | 'condition-handover' | 'condition-return' | 'dispute' | 'review';
export interface NextStep { title: string; text: string; primary?: Step; others: Step[] }

/** What one person can do now. The page draws only what this returns, and the server enforces the same table. */
export function nextStep(b: BorrowingDetail, userId: string): NextStep {
  const owner = b.owner.id === userId;
  const other = owner ? b.borrower.fullName : b.owner.fullName;
  const total = formatMoney(b.totalPrice);
  const toPay = formatMoney(b.totalPrice + b.deposit);
  const due = formatDate(b.returnDate);
  switch (b.status) {
    case 'PENDING':
      return owner ? { title: `${other} would like to borrow this`, text: `Approving holds these dates in your calendar. You earn ${total}, and ${other} pays before you meet. You’ll see their student ID once you approve.`, primary: 'approve', others: ['reject'] }
        : { title: `Waiting for ${other}`, text: 'We’ll tell you as soon as they answer.', others: ['cancel'] };
    case 'APPROVED':
      if (!b.payment) {
        return owner ? { title: `Waiting for ${other} to pay`, text: `You can plan the handover once the ${total} is paid.`, others: ['condition-handover', 'cancel'] }
          : { title: 'Pay to confirm your dates', text: `${other} approved. ShareShelf holds your ${toPay} until the item is back.${b.deposit ? ` ${formatMoney(b.deposit)} of it is a deposit that you get back.` : ''}`, primary: 'pay', others: ['cancel'] };
      }
      return { title: 'Plan the handover', text: `Suggest a place on campus and a time. ${other} can accept it or suggest another.`, primary: 'plan-handover', others: owner ? ['condition-handover', 'cancel'] : ['cancel'] };
    case 'HANDOVER_PENDING': {
      const plan = b.handover;
      if (!plan?.acceptedAt) {
        return plan?.proposedBy === userId ? { title: `Waiting for ${other} to accept the plan`, text: 'You can still change the time or place.', others: owner ? ['replan-handover', 'condition-handover', 'cancel'] : ['replan-handover', 'cancel'] }
          : { title: `${other} suggested a handover`, text: 'Accept it, or suggest something that suits you better.', primary: 'accept-handover', others: ['replan-handover', 'cancel'] };
      }
      if (!plan.ownerConfirmedAt) {
        return owner ? { title: 'Ready for the handover', text: `Record the condition, meet ${other} and hand over the item. The payment is already made. Confirm once they have the item.`, primary: 'confirm-handover', others: ['condition-handover', 'replan-handover', 'cancel'] }
          : { title: 'Ready for the handover', text: `Meet ${other} as planned and check the item. You’ve already paid. They confirm first, then you.`, others: ['replan-handover', 'cancel'] };
      }
      return owner ? { title: `Waiting for ${other} to confirm`, text: 'The loan starts when they confirm they have the item.', others: ['dispute'] }
        : { title: 'Do you have the item?', text: 'Check it against the condition report before you confirm.', primary: 'confirm-receipt', others: ['dispute'] };
    }
    case 'BORROWED':
      return owner ? { title: b.overdue ? 'This item is overdue' : `On loan until ${due}`, text: b.overdue ? `It was due on ${due}. Raise a concern if ${other} doesn’t respond.` : `${other} has it now.`, others: ['dispute'] }
        : { title: b.overdue ? 'This item is overdue' : `Bring it back by ${due}`, text: b.overdue ? `It was due on ${due}. Please return it now.` : 'Record the condition when you return it, so both of you are covered.', primary: 'request-return', others: ['condition-return', 'dispute'] };
    case 'RETURN_REQUESTED':
      return owner ? { title: 'Is it back with you?', text: 'Compare it with the condition reports, then confirm. That releases your payment and their deposit. If something is damaged, raise a concern first.', primary: 'confirm-return', others: ['dispute'] }
        : { title: `Waiting for ${other} to confirm the return`, text: 'You can still add a condition report.', others: ['condition-return', 'dispute'] };
    case 'RETURNED':
      return b.reviewedByMe ? { title: 'All done', text: 'Thanks for sharing and for your review.', others: [] } : { title: 'All done', text: `How was it with ${other}? A short review helps other students.`, primary: 'review', others: [] };
    case 'DISPUTED':
      return { title: 'A moderator is looking at this', text: b.disputeReason ?? 'You’ll both be told the outcome.', others: [] };
    case 'REJECTED':
      return { title: owner ? 'You declined this request' : `${other} declined`, text: b.rejectionReason ?? 'No reason was given.', others: [] };
    case 'CANCELLED':
      return { title: 'This borrowing was cancelled', text: 'The dates are open again.', others: [] };
  }
}
