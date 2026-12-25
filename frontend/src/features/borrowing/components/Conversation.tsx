import { SendHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/components/Button';
import { inputClass } from '@/shared/components/Field';
import { Card, CardTitle } from '@/shared/components/Layout';
import { FormError } from '@/shared/components/States';
import { timeAgo } from '@/shared/lib/dates';
import type { BorrowingDetail, BorrowingMessage } from '@/shared/types/domain';
import { cn } from '@/shared/utils/cn';
import { useMessages, useSendMessage } from '../hooks/useBorrowing';

/** The request message and everything the two people wrote after it, so nobody has to give out a phone number. */
export function Conversation({ borrowing: b, userId, canWrite }: { borrowing: BorrowingDetail; userId: string; canWrite: boolean }) {
  const messages = useMessages(b.id, canWrite);
  const [text, setText] = useState('');
  const send = useSendMessage(b.id, () => setText(''));
  const list = useRef<HTMLOListElement>(null);
  const rows: BorrowingMessage[] = [{ id: 'request', author: b.borrower, text: b.message, createdAt: b.createdAt }, ...(messages.data ?? [])];
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [rows.length]);
  const participant = userId === b.owner.id || userId === b.borrower.id;
  const submit = () => { if (text.trim() && !send.isPending) send.mutate(text.trim()); };
  return (
    <Card>
      <CardTitle>Messages</CardTitle>
      <ol ref={list} aria-live="polite" className="flex max-h-96 flex-col gap-3 overflow-y-auto">{rows.map((m) => {
        const mine = m.author.id === userId;
        const left = participant ? !mine : m.author.id === b.borrower.id;
        return (
          <li key={m.id} className={cn('max-w-[85%]', left ? 'self-start' : 'self-end')}>
            <p className={cn('rounded-2xl px-4 py-2.5 text-[15px] whitespace-pre-line wrap-anywhere', left ? 'rounded-tl-sm bg-surface-2' : 'rounded-tr-sm bg-brand/14')}>{m.text}</p>
            <p className={cn('mt-1 px-1 text-xs text-muted', !left && 'text-right')}>{mine ? 'You' : m.author.fullName}, {timeAgo(m.createdAt)}</p>
          </li>
        );
      })}</ol>
      {canWrite && (
        <form className="mt-5 space-y-3 border-t border-border pt-5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="flex items-end gap-2.5">
            <textarea aria-label="Write a message" placeholder="Write a message" rows={1} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} className={cn(inputClass, 'field-sizing-content max-h-32 min-h-11 resize-none py-2.5')} />
            <Button type="submit" aria-label="Send message" className="size-11 shrink-0 px-0!" disabled={!text.trim()} loading={send.isPending} icon={<SendHorizontal size={18} />} />
          </div>
          <FormError error={send.error} />
          <p className="text-[13px] text-muted">Keep your phone number, home address and payments out of the chat.</p>
        </form>
      )}
    </Card>
  );
}
