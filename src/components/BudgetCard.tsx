import { Target } from 'lucide-react';
import { formatEUR } from '../utils/format';

interface BudgetCardProps {
  spent: number;
  budget: number;
  periodLabel: string;
  onSetBudget?: () => void;
}

/** Progresso das compras do mês face ao orçamento definido. */
export function BudgetCard({ spent, budget, periodLabel, onSetBudget }: BudgetCardProps) {
  if (budget <= 0) {
    return (
      <button
        type="button"
        onClick={onSetBudget}
        className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-4 text-left hover:border-cobalt/50"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt/15 text-cobalt">
          <Target className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-matte">Definir orçamento mensal</p>
          <p className="text-xs text-slate-400">
            Gastaste {formatEUR(spent)} em compras em {periodLabel}. Define um limite para
            acompanhar.
          </p>
        </div>
      </button>
    );
  }

  const ratio = spent / budget;
  const pct = Math.min(ratio * 100, 100);
  const remaining = budget - spent;
  const barColor =
    ratio > 1 ? 'bg-coral' : ratio > 0.8 ? 'bg-coral/70' : 'bg-cobalt';

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Target className="h-4 w-4 text-cobalt" />
          Orçamento de compras · {periodLabel}
        </p>
        {onSetBudget && (
          <button
            type="button"
            onClick={onSetBudget}
            className="text-xs font-semibold text-cobalt hover:underline"
          >
            Alterar
          </button>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-xl font-bold text-matte">
          {formatEUR(spent)}
          <span className="text-sm font-medium text-slate-400"> / {formatEUR(budget)}</span>
        </p>
        <p
          className={`text-xs font-semibold ${
            remaining < 0 ? 'text-coral' : 'text-cobalt'
          }`}
        >
          {remaining < 0
            ? `${formatEUR(-remaining)} acima`
            : `${formatEUR(remaining)} disponível`}
        </p>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
