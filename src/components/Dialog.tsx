import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';

interface DialogProps {
  title: ReactNode;
  titleId: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
  /** Cabeçalho próprio; substitui o título simples. */
  header?: ReactNode;
}

/** Janela modal em vidro fosco, com Escape, foco preso e botão fechar acessível. */
export function Dialog({
  title,
  titleId,
  onClose,
  children,
  maxWidth = 'max-w-lg',
  header,
}: DialogProps) {
  const ref = useDialog<HTMLDivElement>(onClose);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 pt-[env(safe-area-inset-top)] backdrop-blur-xs sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        data-dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`glass-strong max-h-[92vh] w-full ${maxWidth} overflow-y-auto rounded-t-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-matte shadow-2xl shadow-black/50 outline-none sm:rounded-3xl`}
      >
        {header ?? (
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-bold text-matte">
              {title}
            </h2>
            <CloseButton onClick={onClose} />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Fechar"
      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-matte"
    >
      <X className="h-5 w-5" />
    </button>
  );
}
