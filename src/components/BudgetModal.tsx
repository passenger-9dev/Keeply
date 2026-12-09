import { useState, type FormEvent } from 'react';
import { Target } from 'lucide-react';
import { Dialog } from './Dialog';

interface BudgetModalProps {
  current: number;
  onSave: (value: number) => void;
  onClose: () => void;
}

const PRESETS = [100, 250, 500, 1000];

export function BudgetModal({ current, onSave, onClose }: BudgetModalProps) {
  const [value, setValue] = useState(current > 0 ? String(current) : '');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(value.replace(',', '.'));
    onSave(Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
    onClose();
  }

  return (
    <Dialog
      title={
        <span className="inline-flex items-center gap-2">
          <Target className="h-5 w-5 text-cobalt" />
          Orçamento mensal
        </span>
      }
      titleId="budget-title"
      onClose={onClose}
      maxWidth="max-w-sm"
    >
      <form onSubmit={handleSubmit}>
        <p className="text-xs text-slate-400">
          Limite para compras com garantia em cada mês. Fica guardado só neste dispositivo.
        </p>
        <div className="relative mt-3">
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="1"
            data-autofocus
            aria-label="Valor do orçamento mensal em euros"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ex.: 300"
            className="field pr-8! text-base!"
          />
          <span className="pointer-events-none absolute right-3 top-2.5 text-slate-400">€</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setValue(String(p))}
              className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-slate-300 hover:bg-white/10"
            >
              {p} €
            </button>
          ))}
        </div>
        <div className="mt-5 flex justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSave(0);
              onClose();
            }}
            className="rounded-xl px-3 py-2 text-sm font-medium text-slate-400 hover:bg-white/10"
          >
            Sem orçamento
          </button>
          <button
            type="submit"
            className="rounded-xl bg-cobalt px-5 py-2 text-sm font-semibold text-white hover:bg-cobalt-dark"
          >
            Guardar
          </button>
        </div>
      </form>
    </Dialog>
  );
}
