import { useEffect, useState } from 'react';
import { Calendar, Receipt, Store } from 'lucide-react';
import type { WarrantyItem } from '../types/warranty';
import { CATEGORY_COLORS } from '../utils/format';
import { useI18n } from '../i18n';
import { StatusBadge } from './StatusBadge';

interface WarrantyCardProps {
  item: WarrantyItem;
  onSelect: (item: WarrantyItem) => void;
}

export function WarrantyCard({ item, onSelect }: WarrantyCardProps) {
  const { t, categoryLabel, formatCurrency, formatDate } = useI18n();
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!item.imageBlob) {
      setThumbUrl(null);
      return;
    }
    const url = URL.createObjectURL(item.imageBlob);
    setThumbUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item.imageBlob]);

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="glass group flex w-full items-center gap-4 rounded-2xl p-4 text-left transition hover:border-cobalt/50 hover:bg-white/[0.07]"
    >
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
        {thumbUrl ? (
          <img src={thumbUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Receipt className="h-6 w-6 text-slate-500" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="truncate text-base font-semibold text-matte group-hover:text-cobalt">
            {item.productName}
          </h3>
          <StatusBadge expiryDate={item.expiryDate} />
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Store className="h-3.5 w-3.5" />
            {item.store}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {t.expiresLabel}: {formatDate(item.expiryDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded bg-white/5 px-1.5 py-0.5 text-slate-300">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
            />
            {categoryLabel(item.category)}
          </span>
        </div>
      </div>

      {typeof item.price === 'number' && (
        <div className="hidden shrink-0 text-right sm:block">
          <span className="text-sm font-semibold text-matte">{formatCurrency(item.price)}</span>
        </div>
      )}
    </button>
  );
}
