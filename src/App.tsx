import { useEffect, useRef, useState } from 'react';
import { Archive } from 'lucide-react';
import type { NewWarrantyInput, WarrantyItem } from './types/warranty';
import { addWarranty, deleteWarranty, getWarrantyStatus, updateWarranty } from './db/warrantyService';
import { db } from './db/database';
import { useAllWarranties } from './hooks/useWarranties';
import { useSettings } from './hooks/useSettings';
import { WarrantyForm } from './components/WarrantyForm';
import { WarrantyDetail } from './components/WarrantyDetail';
import { BackupModal } from './components/BackupModal';
import { BudgetModal } from './components/BudgetModal';
import { BottomNav, type AppTab } from './components/BottomNav';
import { ToastProvider, useToast } from './components/Toast';
import { VaultView } from './views/VaultView';
import { StatsView } from './views/StatsView';
import { CalendarView } from './views/CalendarView';
import { MoreView } from './views/MoreView';
import { loadSampleWarranties, loadSingleSampleWarranty } from './utils/sampleData';
import { AndroidGuideModal } from './components/AndroidGuideModal';
import { clearLaunchParams, parseLaunchAction, takeSharedFile } from './utils/launchActions';
import { runExpiryNotifications } from './utils/notifications';
import { haptic, initNativeShell, isNativeApp } from './utils/platform';
import { listenReminderTaps } from './utils/nativeReminders';
import { LanguageProvider, useI18n } from './i18n';

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <KeeplyApp />
      </ToastProvider>
    </LanguageProvider>
  );
}

function KeeplyApp() {
  const [tab, setTab] = useState<AppTab>('cofre');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<WarrantyItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<WarrantyItem | null>(null);
  const [showBackup, setShowBackup] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [showAndroid, setShowAndroid] = useState(false);
  const [sharedFile, setSharedFile] = useState<File | null>(null);

  const allItems = useAllWarranties();
  const { settings, update } = useSettings();
  const toast = useToast();
  const { lang, t } = useI18n();

  // Atalhos do ícone, "Partilhar com o Keeply" e toque em notificações.
  const launchHandled = useRef(false);
  useEffect(() => {
    if (launchHandled.current || allItems === undefined) return;
    launchHandled.current = true;
    const action = parseLaunchAction(window.location.search);
    clearLaunchParams();
    if (action.kind === 'nova') {
      setEditingItem(null);
      setShowForm(true);
    } else if (action.kind === 'separador') {
      setTab(action.tab);
    } else if (action.kind === 'garantia') {
      const item = allItems.find((i) => i.id === action.id);
      if (item) setSelectedItem(item);
    } else if (action.kind === 'partilha') {
      void takeSharedFile().then((file) => {
        setEditingItem(null);
        setSharedFile(file);
        setShowForm(true);
        if (!file) toast(t.toastShareError, 'error');
      });
    }
  }, [allItems, toast]);

  // App nativa: barra de estado, ecrã inicial e toque nos avisos agendados.
  const [tappedId, setTappedId] = useState<string | null>(null);
  useEffect(() => {
    if (!isNativeApp()) return;
    void initNativeShell();
    let stop: (() => void) | undefined;
    let cancelled = false;
    void listenReminderTaps((id) => setTappedId(id)).then((fn) => {
      if (cancelled) fn();
      else stop = fn;
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
  useEffect(() => {
    if (!tappedId || !allItems) return;
    const item = allItems.find((i) => i.id === tappedId);
    if (item) setSelectedItem(item);
    setTappedId(null);
  }, [tappedId, allItems]);

  // Avisos de prazos ao abrir a app e ao voltar a ela.
  useEffect(() => {
    if (!allItems) return;
    void runExpiryNotifications(allItems);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void runExpiryNotifications(allItems);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [allItems]);

  const expiringCount =
    allItems?.filter((i) => getWarrantyStatus(i.expiryDate) === 'a_expirar').length ?? 0;

  async function handleSave(data: NewWarrantyInput) {
    if (editingItem) {
      await updateWarranty(editingItem.id, data);
      toast(t.toastUpdated);
    } else {
      await addWarranty(data);
      toast(t.toastSaved);
    }
    haptic();
    setShowForm(false);
    setEditingItem(null);
    setSharedFile(null);
  }

  function openNew() {
    setEditingItem(null);
    setShowForm(true);
  }

  function handleEdit(item: WarrantyItem) {
    setSelectedItem(null);
    setEditingItem(item);
    setShowForm(true);
  }

  async function handleLoadSingleSample() {
    const id = await loadSingleSampleWarranty(lang);
    const item = await db.warranties.get(id);
    toast(t.toastSampleCreated);
    if (item) {
      setEditingItem(item);
      setShowForm(true);
    }
  }

  async function handleLoadSamples() {
    const count = await loadSampleWarranties(lang);
    toast(t.toastSamplesAdded(count));
    setTab('estatisticas');
  }

  const TAB_TITLES: Record<AppTab, { title: string; subtitle: string }> = {
    cofre: { title: 'Keeply', subtitle: t.headerVaultSub },
    estatisticas: { title: t.headerStatsTitle, subtitle: t.headerStatsSub },
    calendario: { title: t.headerCalendarTitle, subtitle: t.headerCalendarSub },
    mais: { title: t.headerMoreTitle, subtitle: t.headerMoreSub },
  };
  const header = TAB_TITLES[tab];

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-midnight/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src={`${import.meta.env.BASE_URL}keeply-icon.png`}
              alt=""
              className="h-9 w-9 rounded-xl shadow-lg shadow-cobalt/20"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-matte">{header.title}</h1>
              <p className="text-[11px] font-medium text-slate-400">{header.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowBackup(true)}
            aria-label={t.backupAria}
            className="glass inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <Archive className="h-4 w-4" />
            <span className="hidden sm:inline">{t.backup}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-5">
        {tab === 'cofre' && (
          <VaultView
            allItems={allItems}
            monthlyBudget={settings.monthlyBudget}
            onSelect={setSelectedItem}
            onAdd={openNew}
            onSetBudget={() => setShowBudget(true)}
            onLoadSample={handleLoadSingleSample}
          />
        )}
        {tab === 'estatisticas' && (
          <StatsView
            allItems={allItems}
            monthlyBudget={settings.monthlyBudget}
            onSetBudget={() => setShowBudget(true)}
          />
        )}
        {tab === 'calendario' && <CalendarView allItems={allItems} onSelect={setSelectedItem} />}
        {tab === 'mais' && (
          <MoreView
            allItems={allItems}
            monthlyBudget={settings.monthlyBudget}
            onSetBudget={() => setShowBudget(true)}
            onOpenBackup={() => setShowBackup(true)}
            onLoadSamples={handleLoadSamples}
            onOpenAndroidGuide={() => setShowAndroid(true)}
          />
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} onAdd={openNew} expiringCount={expiringCount} />

      {showForm && (
        <WarrantyForm
          key={editingItem?.id ?? 'new'}
          initialItem={editingItem}
          initialFile={sharedFile}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
            setSharedFile(null);
          }}
        />
      )}

      {selectedItem && (
        <WarrantyDetail
          item={allItems?.find((i) => i.id === selectedItem.id) ?? selectedItem}
          onEdit={handleEdit}
          onDelete={deleteWarranty}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {showAndroid && <AndroidGuideModal onClose={() => setShowAndroid(false)} />}

      {showBackup && <BackupModal onClose={() => setShowBackup(false)} />}

      {showBudget && (
        <BudgetModal
          current={settings.monthlyBudget}
          onSave={(value) => {
            update({ monthlyBudget: value });
            toast(value > 0 ? t.toastBudgetUpdated : t.toastBudgetRemoved);
          }}
          onClose={() => setShowBudget(false)}
        />
      )}
    </div>
  );
}
