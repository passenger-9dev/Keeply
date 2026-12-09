import { useState } from 'react';
import { Receipt, ShoppingBag, TrendingUp } from 'lucide-react';
import { WARRANTY_CATEGORIES, type WarrantyItem } from '../types/warranty';
import { getWarrantyStatus } from '../db/warrantyService';
import { MonthNavigator } from '../components/MonthNavigator';
import { BarChart, DonutChart } from '../components/Charts';
import { BudgetCard } from '../components/BudgetCard';
import { CATEGORY_COLORS, isoYearMonth } from '../utils/format';
import { useI18n } from '../i18n';

interface StatsViewProps {
  allItems: WarrantyItem[] | undefined;
  monthlyBudget: number;
  onSetBudget: () => void;
}

type Period = 'mes' | 'ano';

export function StatsView({ allItems, monthlyBudget, onSetBudget }: StatsViewProps) {
  const { t, months, monthsShort, categoryLabel, formatCurrency } = useI18n();
  const now = new Date();
  const [period, setPeriod] = useState<Period>('mes');
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  if (!allItems) {
    return <div className="py-16 text-center text-sm text-slate-400">{t.loading}</div>;
  }

  const inPeriod = allItems.filter((item) => {
    const ym = isoYearMonth(item.purchaseDate);
    return ym.year === year && (period === 'ano' || ym.month === month);
  });

  const totalSpent = inPeriod.reduce((s, i) => s + (i.price ?? 0), 0);
  const average = inPeriod.length > 0 ? totalSpent / inPeriod.length : 0;

  const byCategory = WARRANTY_CATEGORIES.map((cat) => {
    const catItems = inPeriod.filter((i) => i.category === cat);
    return {
      label: categoryLabel(cat),
      color: CATEGORY_COLORS[cat],
      value: catItems.reduce((s, i) => s + (i.price ?? 0), 0),
      count: catItems.length,
    };
  })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.value - a.value);

  const monthly = monthsShort.map((label, m) => ({
    label,
    value: allItems
      .filter((i) => {
        const ym = isoYearMonth(i.purchaseDate);
        return ym.year === year && ym.month === m;
      })
      .reduce((s, i) => s + (i.price ?? 0), 0),
    highlight: period === 'mes' && m === month,
  }));

  const statusCounts = { ativa: 0, a_expirar: 0, expirada: 0 };
  for (const item of inPeriod) statusCounts[getWarrantyStatus(item.expiryDate)]++;
  const statusTotal = inPeriod.length || 1;

  const periodLabel = period === 'mes' ? `${months[month]} ${year}` : String(year);

  return (
    <div className="space-y-5">
      <div className="flex rounded-2xl border border-white/10 bg-white/5 p-1">
        {(['mes', 'ano'] as Period[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`flex-1 rounded-xl py-1.5 text-sm font-semibold transition ${
              period === p ? 'bg-cobalt text-white shadow-lg shadow-cobalt/25' : 'text-slate-400'
            }`}
          >
            {p === 'mes' ? t.monthly : t.annual}
          </button>
        ))}
      </div>

      <MonthNavigator
        year={year}
        month={period === 'mes' ? month : null}
        onChange={(y, m) => {
          setYear(y);
          if (m !== null) setMonth(m);
        }}
      />

      <section className="grid grid-cols-3 gap-3">
        <div className="glass rounded-2xl p-3.5">
          <ShoppingBag className="h-4 w-4 text-cobalt" />
          <p className="mt-2 truncate text-base font-bold text-matte sm:text-lg">
            {formatCurrency(totalSpent, true)}
          </p>
          <p className="text-[11px] text-slate-400">{t.spent}</p>
        </div>
        <div className="glass rounded-2xl p-3.5">
          <Receipt className="h-4 w-4 text-indigo-500" />
          <p className="mt-2 text-base font-bold text-matte sm:text-lg">{inPeriod.length}</p>
          <p className="text-[11px] text-slate-400">{t.purchases}</p>
        </div>
        <div className="glass rounded-2xl p-3.5">
          <TrendingUp className="h-4 w-4 text-coral" />
          <p className="mt-2 truncate text-base font-bold text-matte sm:text-lg">
            {formatCurrency(average, true)}
          </p>
          <p className="text-[11px] text-slate-400">{t.average}</p>
        </div>
      </section>

      {period === 'mes' && (
        <BudgetCard
          spent={totalSpent}
          budget={monthlyBudget}
          periodLabel={months[month]}
          onSetBudget={onSetBudget}
        />
      )}

      {/* Por categoria */}
      <section className="glass rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-matte">{t.byCategory}</h3>
        <p className="text-xs text-slate-400">{periodLabel}</p>

        {byCategory.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            {t.noPurchasesInPeriod}
          </p>
        ) : (
          <div className="mt-4 grid items-center gap-6 sm:grid-cols-2">
            <DonutChart
              slices={byCategory}
              centerTitle={t.total}
              centerValue={formatCurrency(totalSpent, true)}
            />
            <ul className="space-y-3">
              {byCategory.map((c) => {
                const pct = totalSpent > 0 ? (c.value / totalSpent) * 100 : 0;
                return (
                  <li key={c.label}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2 text-slate-200">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        {c.label}
                        <span className="text-xs text-slate-400">×{c.count}</span>
                      </span>
                      <span className="font-semibold text-matte">{formatCurrency(c.value)}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: c.color }}
                        />
                      </div>
                      <span className="w-10 text-right text-[11px] text-slate-400">
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Por mês */}
      <section className="glass rounded-2xl p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-matte">{t.byMonth(year)}</h3>
          <span className="text-xs text-slate-400">
            {formatCurrency(monthly.reduce((s, m) => s + m.value, 0))}
          </span>
        </div>
        <BarChart
          data={monthly}
          onSelect={(m) => {
            setPeriod('mes');
            setMonth(m);
          }}
        />
      </section>

      {/* Estado */}
      {inPeriod.length > 0 && (
        <section className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-matte">{t.currentStatus}</h3>
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="bg-cobalt"
              style={{ width: `${(statusCounts.ativa / statusTotal) * 100}%` }}
            />
            <div
              className="bg-coral"
              style={{ width: `${(statusCounts.a_expirar / statusTotal) * 100}%` }}
            />
            <div
              className="bg-slate-500"
              style={{ width: `${(statusCounts.expirada / statusTotal) * 100}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cobalt" />
              {t.active} {statusCounts.ativa}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-coral" />
              {t.expiring} {statusCounts.a_expirar}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-500" />
              {t.expired} {statusCounts.expirada}
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
