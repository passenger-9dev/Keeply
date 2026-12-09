import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

type ToastKind = 'success' | 'error';

interface ToastState {
  id: number;
  message: string;
  kind: ToastKind;
}

const ToastContext = createContext<(message: string, kind?: ToastKind) => void>(() => {});

/** Mostra uma mensagem discreta de confirmação durante ~2,5 s. */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((message: string, kind: ToastKind = 'success') => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message, kind });
    timer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4"
      >
        {toast && (
          <div
            key={toast.id}
            role="status"
            className="animate-toast-in glass-strong inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-matte shadow-xl shadow-black/40"
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-cobalt" />
            ) : (
              <AlertCircle className="h-4 w-4 text-coral" />
            )}
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
