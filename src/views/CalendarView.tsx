import { useState } from 'react';
import { CalendarPlus, ShoppingBag, TimerOff } from 'lucide-react';
import type { WarrantyItem } from '../types/warranty';
import { formatDatePT, getWarrantyStatus } from '../db/warrantyService';
import { MonthNavigator } from '../components/MonthNavigator';
import { StatusBadge } from '../components/StatusBadge';
import { downloadWarrantyIcs } from '../utils/icsGenerator';
import {
  MONTHS_PT,
  WEEKDAYS_SHORT_PT,
  formatEUR,
  toISO,
  todayISO,
} from '../utils/format';

interface CalendarViewProps {
  allItems: WarrantyItem[] | undefined;
  onSelect: (item: WarrantyItem) => void;
}

const STATUS_DOT = {
  ativa: 'bg-cobalt',
  a_expirar: 'bg-coral',
  expirada: 'bg-coral',
} as const;

export function CalendarView({ allItems, onSelect }: CalendarViewProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  if (!allItems) {
    return <div className="py-16 text-center text-sm text-slate-400">A carregar...</div>;
  }

  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const expiring = allItems.filter((i) => i.expiryDate.startsWith(prefix));
  const purchased = allItems.filter((i) => i.purchaseDate.startsWith(prefix));

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // segunda = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayISO();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shownExpiring = selectedDay
    ? expiring.filter((i) => i.expiryDate === selectedDay)
    : expiring;
  const shownPurchased = selectedDay
    ? purchased.filter((i) => i.purchaseDate === selectedDay)
    : purchased;

  return (
    <div className="space-y-5">
      <MonthNavigator
        year={year}
        month={month}
        onChange={(y, m) => {
          setYear(y);
          if (m !== null) setMonth(m);
          setSelectedDay(null);
        }}
      />

      <section className="glass rounded-2xl p-3 sm:p-4">
        <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
          {WEEKDAYS_SHORT_PT.map((d) => (
            <div key={d} className="py-1.5">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`e${idx}`} className="aspect-square" />;
            const iso = toISO(year, month, day);
            const dayExpiring = expiring.filter((i) => i.expiryDate === iso);
            const dayPurchased = purchased.filter((i) => i.purchaseDate === iso);
            const isSelected = selectedDay === iso;
            const isToday = today === iso;
            const isWeekend = idx % 7 >= 5;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDay(isSelected ? null : iso)}
                className={`flex aspect-square flex-col items-center justify-start gap-1 rounded-xl pt-1.5 text-sm transition ${
                  isSelected
                    ? 'bg-cobalt text-white'
                    : isToday
                      ? 'bg-cobalt/15 font-bold text-cobalt ring-1 ring-cobalt/40'
                      : `${isWeekend ? 'text-slate-400' : 'text-slate-200'} hover:bg-white/10`
                }`}
              >
                {day}
                <span className="flex gap-0.5">
                  {dayExpiring.slice(0, 3).map((i) => (
                    <span
                      key={i.id}
                      className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[getWarrantyStatus(i.expiryDate)]}`}
                    />
                  ))}
                  {dayPurchased.length > 0 && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-slate-300' : 'bg-indigo-400'
                      }`}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            Fim de garantia
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            Compra
          </span>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-matte">
          <TimerOff className="h-4 w-4 text-coral" />
          {selectedDay
            ? `Garantias que terminam a ${formatDatePT(selectedDay)}`
            : `Garantias que terminam em ${MONTHS_PT[month]}`}
        </h3>
        {shownExpiring.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-4 text-center text-sm text-slate-400">
            Nenhuma garantia termina neste período.
          </p>
        ) : (
          shownExpiring.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 glass rounded-2xl p-3.5"
            >
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate text-sm font-semibold text-matte">
                  {item.productName}
                </p>
                <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                  {formatDatePT(item.expiryDate)}
                  <StatusBadge expiryDate={item.expiryDate} />
                </p>
              </button>
              {getWarrantyStatus(item.expiryDate) !== 'expirada' && (
                <button
                  type="button"
                  onClick={() => downloadWarrantyIcs(item)}
                  title="Adicionar lembrete ao calendário (.ics)"
                  className="shrink-0 rounded-xl border border-cobalt/40 p-2 text-cobalt hover:bg-cobalt/15"
                >
                  <CalendarPlus className="h-4 w-4" />
                </button>
              )}
            </div>
          ))
        )}
      </section>

      <section className="space-y-2">
        <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-matte">
          <ShoppingBag className="h-4 w-4 text-indigo-500" />
          {selectedDay ? 'Compras neste dia' : `Compras em ${MONTHS_PT[month]}`}
        </h3>
        {shownPurchased.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-4 text-center text-sm text-slate-400">
            Sem compras registadas.
          </p>
        ) : (
          shownPurchased.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className="flex w-full items-center justify-between gap-3 glass rounded-2xl p-3.5 text-left hover:border-cobalt/50"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-matte">
                  {item.productName}
                </span>
                <span className="text-xs text-slate-400">
                  {formatDatePT(item.purchaseDate)} · {item.store}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-matte">
                {typeof item.price === 'number' ? formatEUR(item.price) : '—'}
              </span>
            </button>
          ))
        )}
      </section>
    </div>
  );
}
