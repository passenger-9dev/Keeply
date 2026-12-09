import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHS_PT } from '../utils/format';

interface MonthNavigatorProps {
  year: number;
  /** 0-11, ou null para navegar apenas por ano. */
  month: number | null;
  onChange: (year: number, month: number | null) => void;
}

export function MonthNavigator({ year, month, onChange }: MonthNavigatorProps) {
  function step(delta: number) {
    if (month === null) {
      onChange(year + delta, null);
      return;
    }
    const total = year * 12 + month + delta;
    onChange(Math.floor(total / 12), ((total % 12) + 12) % 12);
  }

  const label = month === null ? String(year) : `${MONTHS_PT[month]} ${year}`;

  return (
    <div className="flex items-center justify-between glass rounded-2xl px-2 py-1.5">
      <button
        type="button"
        aria-label="Anterior"
        onClick={() => step(-1)}
        className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-matte"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <span className="text-sm font-semibold text-matte">{label}</span>
      <button
        type="button"
        aria-label="Seguinte"
        onClick={() => step(1)}
        className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-matte"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
