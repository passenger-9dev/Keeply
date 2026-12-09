import { useState } from 'react';
import { AlertTriangle, Plus, Search, ShieldCheck, Sparkles, Undo2 } from 'lucide-react';
import { WARRANTY_CATEGORIES, type WarrantyItem, type WarrantyStatus } from '../types/warranty';
import {
  computeStats,
  filterWarranties,
  type WarrantySort,
} from '../hooks/useWarranties';
import { formatDatePT, getDaysRemaining, getReturnDeadline, getWarrantyStatus } from '../db/warrantyService';
import { WarrantyCard } from '../components/WarrantyCard';
import { BudgetCard } from '../components/BudgetCard';
import { CATEGORY_COLORS, MONTHS_PT, formatEUR, isoYearMonth } from '../utils/format';

interface VaultViewProps {
  allItems: WarrantyItem[] | undefined;
  monthlyBudget: number;
  onSelect: (item: WarrantyItem) => void;
  onAdd: () => void;
  onSetBudget: () => void;
  onLoadSample: () => void;
}

const STATUS_CHIPS: { id: 'Todas' | WarrantyStatus; label: string }[] = [
  { id: 'Todas', label: 'Todas' },
  { id: 'ativa', label: 'Ativas' },
  { id: 'a_expirar', label: 'A expirar' },
  { id: 'expirada', label: 'Expiradas' },
];

export function VaultView({
  allItems,
  monthlyBudget,
  onSelect,
  onAdd,
  onSetBudget,
  onLoadSample,
}: VaultViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState<'Todas' | WarrantyStatus>('Todas');
  const [sort, setSort] = useState<WarrantySort>('expiry');

  if (!allItems) {
    return (
      <div className="py-16 text-center text-sm text-slate-400">A carregar cofre local...</div>
    );
  }

  const stats = computeStats(allItems);
  const items = filterWarranties(allItems, search, category, statusFilter, sort);

  const now = new Date();
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth();
  const spentThisMonth = allItems.reduce((sum, item) => {
    const { year, month } = isoYearMonth(item.purchaseDate);
    return year === thisYear && month === thisMonth ? sum + (item.price ?? 0) : sum;
  }, 0);

  const expiringSoon = allItems
    .filter((i) => getWarrantyStatus(i.expiryDate) === 'a_expirar')
    .slice(0, 3);

  const returnsOpen = allItems
    .map((item) => {
      const deadline = getReturnDeadline(item);
      return deadline ? { item, deadline, days: getDaysRemaining(deadline) } : null;
    })
    .filter((r): r is { item: WarrantyItem; deadline: string; days: number } => !!r && r.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

  const statusCount: Record<'Todas' | WarrantyStatus, number> = {
    Todas: stats.total,
    ativa: stats.ativas,
    a_expirar: stats.aExpirar,
    expirada: stats.expiradas,
  };

  if (stats.total === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cobalt/15">
          <ShieldCheck className="h-8 w-8 text-cobalt" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-matte">
          O teu cofre ainda está vazio
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-400">
          Adiciona a tua primeira fatura para acompanhar o prazo de garantia, ver estatísticas
          de compras e receber lembretes — tudo offline.
        </p>
        <div className="mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt px-4 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-dark"
          >
            <Plus className="h-4 w-4" />
            Adicionar fatura
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
          >
            <Sparkles className="h-4 w-4 text-coral" />
            Carregar exemplo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Resumo principal */}
      <section className="overflow-hidden rounded-3xl bg-linear-to-br from-cobalt via-cobalt-dark to-coral/80 p-5 text-white shadow-lg shadow-cobalt/25">
        <p className="text-xs font-medium text-blue-100">Valor protegido por garantia</p>
        <p className="mt-1 text-3xl font-bold tracking-tight">{formatEUR(stats.totalValue)}</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-white/15 px-2 py-2.5">
            <p className="text-lg font-bold">{stats.ativas}</p>
            <p className="text-[11px] text-blue-50">Ativas</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-2 py-2.5">
            <p className="text-lg font-bold text-orange-100">{stats.aExpirar}</p>
            <p className="text-[11px] text-blue-50">A expirar</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-2 py-2.5">
            <p className="text-lg font-bold">{stats.expiradas}</p>
            <p className="text-[11px] text-blue-50">Expiradas</p>
          </div>
        </div>
      </section>

      <BudgetCard
        spent={spentThisMonth}
        budget={monthlyBudget}
        periodLabel={MONTHS_PT[thisMonth]}
        onSetBudget={onSetBudget}
      />

      {/* Alertas */}
      {expiringSoon.length > 0 && (
        <section className="rounded-2xl border border-coral/30 bg-coral/10 p-4">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-coral">
            <AlertTriangle className="h-4 w-4" />
            Atenção: garantias a terminar
          </p>
          <ul className="mt-2 space-y-1.5">
            {expiringSoon.map((item) => {
              const days = getDaysRemaining(item.expiryDate);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-left text-sm hover:bg-white/10"
                  >
                    <span className="truncate font-medium text-matte">
                      {item.productName}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-coral">
                      {days === 0 ? 'Hoje' : `${days} dias`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {returnsOpen.length > 0 && (
        <section className="glass rounded-2xl p-4">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-matte">
            <Undo2 className="h-4 w-4 text-cobalt" />
            Ainda podes devolver
          </p>
          <ul className="mt-2 space-y-1.5">
            {returnsOpen.map(({ item, deadline, days }) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-left text-sm hover:bg-white/10"
                >
                  <span className="truncate font-medium text-matte">{item.productName}</span>
                  <span
                    className={`shrink-0 text-xs font-semibold ${days <= 3 ? 'text-coral' : 'text-cobalt'}`}
                  >
                    {days === 0 ? 'Hoje' : `até ${formatDatePT(deadline)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Pesquisa e filtros */}
      <section className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar produto, loja ou notas..."
              className="field pl-10!"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as WarrantySort)}
            aria-label="Ordenar"
            className="field w-auto!"
          >
            <option value="expiry">Expira primeiro</option>
            <option value="recent">Compra recente</option>
            <option value="price">Maior valor</option>
          </select>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_CHIPS.map((chip) => {
            const active = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-cobalt text-white'
                    : 'glass text-slate-300 hover:bg-white/10'
                }`}
              >
                {chip.label}
                <span className={`ml-1.5 ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                  {statusCount[chip.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {['Todas', ...WARRANTY_CATEGORIES].map((cat) => {
            const active = category === cat;
            const color =
              cat === 'Todas' ? '#F8FAFC' : CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-cobalt/15 text-cobalt ring-1 ring-cobalt/40'
                    : 'text-slate-400 hover:bg-white/10'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                {cat === 'Todas' ? 'Todas as categorias' : cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Lista */}
      <section className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
            <h3 className="text-base font-semibold text-matte">Nenhum resultado encontrado</h3>
            <p className="mt-1 text-sm text-slate-400">
              Tenta ajustar a pesquisa ou os filtros selecionados.
            </p>
          </div>
        ) : (
          items.map((item) => <WarrantyCard key={item.id} item={item} onSelect={onSelect} />)
        )}
      </section>
    </div>
  );
}
