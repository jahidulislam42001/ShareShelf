import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Page } from '@/shared/types/api';
import { Button } from './Button';

export function Pagination({ page, onChange }: { page: Page<unknown>; onChange: (page: number) => void }) {
  if (page.totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
      <Button variant="outline" size="sm" disabled={page.page === 0} onClick={() => onChange(page.page - 1)} icon={<ChevronLeft size={16} />}>Previous</Button>
      <span className="text-sm text-muted tabular-nums">Page {page.page + 1} of {page.totalPages}</span>
      <Button variant="outline" size="sm" disabled={page.page + 1 >= page.totalPages} onClick={() => onChange(page.page + 1)}>Next<ChevronRight size={16} /></Button>
    </nav>
  );
}
