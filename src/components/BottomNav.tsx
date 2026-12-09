import { CalendarDays, MoreHorizontal, PieChart, Plus, ShieldCheck } from 'lucide-react';
import type { ComponentType } from 'react';
import { useI18n } from '../i18n';

export type AppTab = 'cofre' | 'estatisticas' | 'calendario' | 'mais';

interface BottomNavProps {
  active: AppTab;
  onChange: (tab: AppTab) => void;
  onAdd: () => void;
  expiringCount: number;
}

interface TabDef {
  id: AppTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export function BottomNav({ active, onChange, onAdd, expiringCount }: BottomNavProps) {
  const { t } = useI18n();
  const LEFT_TABS: TabDef[] = [
    { id: 'cofre', label: t.tabVault, icon: ShieldCheck },
    { id: 'estatisticas', label: t.tabStats, icon: PieChart },
  ];
  const RIGHT_TABS: TabDef[] = [
    { id: 'calendario', label: t.tabCalendar, icon: CalendarDays },
    { id: 'mais', label: t.tabMore, icon: MoreHorizontal },
  ];
  function renderTab(tab: TabDef) {
    const Icon = tab.icon;
    const isActive = tab.id === active;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChange(tab.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition ${
          isActive ? 'text-cobalt' : 'text-slate-400 hover:text-matte'
        }`}
      >
        <Icon className="h-5 w-5" />
        {tab.label}
        {tab.id === 'calendario' && expiringCount > 0 && (
          <span className="absolute right-[calc(50%-20px)] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-bold text-white">
            {expiringCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-midnight/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-end px-2">
        {LEFT_TABS.map(renderTab)}
        <div className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={onAdd}
            aria-label={t.newWarranty}
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-cobalt text-white shadow-lg shadow-cobalt/40 ring-4 ring-midnight transition hover:bg-cobalt-dark"
          >
            <Plus className="h-7 w-7" />
          </button>
        </div>
        {RIGHT_TABS.map(renderTab)}
      </div>
    </nav>
  );
}
