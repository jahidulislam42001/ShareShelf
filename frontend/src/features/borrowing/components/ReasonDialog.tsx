import { useState } from 'react';
import { Button } from '@/shared/components/Button';
import { TextAreaField } from '@/shared/components/Field';
import { Modal } from '@/shared/components/Modal';
import { FormError } from '@/shared/components/States';

interface Props { title: string; intro: string; label: string; submitLabel: string; minLength?: number; optional?: boolean; loading: boolean; error: unknown; onSubmit: (reason: string) => void; onClose: () => void }
export function ReasonDialog({ title, intro, label, submitLabel, minLength = 0, optional, loading, error, onSubmit, onClose }: Props) {
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState<string>();
  return (
    <Modal title={title} onClose={onClose}>
      <form noValidate className="space-y-5" onSubmit={(e) => { e.preventDefault(); const value = reason.trim(); if (value.length < minLength) setProblem(`Write at least ${minLength} characters.`); else { setProblem(undefined); onSubmit(value); } }}>
        <p className="text-[15px] text-muted">{intro}</p>
        <TextAreaField label={label} optional={optional} value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} error={problem} />
        <FormError error={error} />
        <Button type="submit" className="w-full" loading={loading}>{submitLabel}</Button>
      </form>
    </Modal>
  );
}
