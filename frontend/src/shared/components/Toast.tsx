import { CircleAlert, CircleCheck } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { toApiError } from '@/shared/api/apiClient';

interface ToastMessage { id: number; text: string; tone: 'success' | 'error' }
interface ToastApi { success: (text: string) => void; error: (error: unknown) => void }
const ToastContext = createContext<ToastApi | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const push = useCallback((text: string, tone: ToastMessage['tone']) => {
    const id = nextId++;
    setToasts((all) => [...all.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), tone === 'error' ? 7000 : 4000);
  }, []);
  const api = useMemo<ToastApi>(() => ({ success: (text) => push(text, 'success'), error: (e) => push(toApiError(e).message, 'error') }), [push]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="flex items-center gap-2.5 rounded-full border border-white/10 bg-ink px-5 py-3 text-sm text-white shadow-2xl">
            {t.tone === 'success' ? <CircleCheck size={18} className="shrink-0 text-brand" /> : <CircleAlert size={18} className="shrink-0 text-red-400" />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
