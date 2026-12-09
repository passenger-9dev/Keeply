import { getDaysRemaining, getWarrantyStatus } from '../db/warrantyService';
import { useI18n } from '../i18n';

interface StatusBadgeProps {
  expiryDate: string;
}

export function StatusBadge({ expiryDate }: StatusBadgeProps) {
  const { t } = useI18n();
  const status = getWarrantyStatus(expiryDate);
  const days = getDaysRemaining(expiryDate);

  if (status === 'expirada') {
    return (
      <span className="inline-flex items-center rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-slate-400 ring-1 ring-inset ring-white/10">
        {t.expiredBadge}
      </span>
    );
  }

  if (status === 'a_expirar') {
    return (
      <span className="inline-flex items-center rounded-full bg-coral/15 px-2.5 py-0.5 text-xs font-semibold text-coral ring-1 ring-inset ring-coral/30">
        {days === 0 ? t.expiresToday : t.expiresIn(days)}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-cobalt/15 px-2.5 py-0.5 text-xs font-semibold text-cobalt ring-1 ring-inset ring-cobalt/30">
      {t.activeDays(days)}
    </span>
  );
}
