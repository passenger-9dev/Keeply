import { useState } from 'react';
import {
  Archive,
  Bell,
  BellOff,
  Download,
  Globe,
  Smartphone,
  ChevronRight,
  FileSpreadsheet,
  Lock,
  Sparkles,
  Target,
  WifiOff,
} from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import type { WarrantyItem } from '../types/warranty';
import { downloadWarrantiesCsv } from '../utils/csvExport';
import { formatEUR } from '../utils/format';
import {
  disableNotifications,
  enableNotifications,
  notificationsEnabled,
  notificationsSupported,
  runExpiryNotifications,
} from '../utils/notifications';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { isIosBrowser, isNativeApp, isStandalone } from '../utils/platform';
import { useToast } from '../components/Toast';
import { useI18n } from '../i18n';

interface MoreViewProps {
  allItems: WarrantyItem[] | undefined;
  monthlyBudget: number;
  onSetBudget: () => void;
  onOpenBackup: () => void;
  onLoadSamples: () => void;
  onOpenAndroidGuide: () => void;
}

interface RowProps {
  icon: ComponentType<{ className?: string }>;
  iconClass: string;
  title: string;
  subtitle: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

function Row({ icon: Icon, iconClass, title, subtitle, onClick, disabled }: RowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-white/5 disabled:opacity-50"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-matte">{title}</span>
        <span className="block text-xs text-slate-400">{subtitle}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
    </button>
  );
}

export function MoreView({
  allItems,
  monthlyBudget,
  onSetBudget,
  onOpenBackup,
  onLoadSamples,
  onOpenAndroidGuide,
}: MoreViewProps) {
  const count = allItems?.length ?? 0;
  const toast = useToast();
  const { lang, setLang, t } = useI18n();
  const [notifOn, setNotifOn] = useState(notificationsEnabled);
  const { canInstall, installed, install } = useInstallPrompt();

  async function toggleNotifications() {
    if (notifOn) {
      disableNotifications();
      setNotifOn(false);
      toast('Notificações desligadas.');
      return;
    }
    const ok = await enableNotifications();
    setNotifOn(ok);
    if (!ok) {
      toast(
        isNativeApp()
          ? 'Notificações bloqueadas. Permite-as nas Definições do telemóvel → Keeply.'
          : 'O navegador bloqueou as notificações. Permite-as nas definições do site.',
        'error'
      );
      return;
    }
    const shown = allItems ? await runExpiryNotifications(allItems) : 0;
    toast(shown > 0 ? `Notificações ativas (${shown} aviso(s) agora).` : 'Notificações ativas.');
  }

  return (
    <div className="space-y-5">
      <section>
        <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Planeamento
        </h3>
        <div className="divide-y divide-white/10 overflow-hidden glass rounded-2xl">
          <Row
            icon={Target}
            iconClass="bg-cobalt/15 text-cobalt"
            title="Orçamento mensal de compras"
            subtitle={monthlyBudget > 0 ? `${formatEUR(monthlyBudget)} por mês` : 'Não definido'}
            onClick={onSetBudget}
          />
          <Row
            icon={notifOn ? Bell : BellOff}
            iconClass={notifOn ? 'bg-cobalt/15 text-cobalt' : 'bg-white/10 text-slate-300'}
            title="Notificações de prazos"
            subtitle={
              !notificationsSupported()
                ? isIosBrowser() && !isStandalone()
                  ? 'No iPhone: adiciona primeiro o Keeply ao ecrã principal'
                  : 'Este navegador não suporta notificações'
                : notifOn
                  ? 'Ligadas: avisos a 30, 7 e 1 dia do fim da garantia e da devolução'
                  : 'Desligadas — toca para ativar'
            }
            disabled={!notificationsSupported()}
            onClick={toggleNotifications}
          />
        </div>
      </section>

      <section>
        <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Telemóvel
        </h3>
        <div className="divide-y divide-white/10 overflow-hidden glass rounded-2xl">
          {canInstall && !installed && !isNativeApp() && (
            <Row
              icon={Download}
              iconClass="bg-cobalt/15 text-cobalt"
              title="Instalar o Keeply"
              subtitle="Adiciona ao ecrã principal e usa sem internet"
              onClick={async () => {
                if (await install()) toast('Keeply instalado.');
              }}
            />
          )}
          <Row
            icon={Smartphone}
            iconClass="bg-coral/15 text-coral"
            title={isNativeApp() ? 'App do Keeply neste telemóvel' : 'Usar no telemóvel (Android e iPhone)'}
            subtitle={
              isNativeApp()
                ? 'Avisos agendados, partilha e ficheiros'
                : installed
                  ? 'Instalado neste dispositivo'
                  : 'Instalar, atalhos, partilha e notificações'
            }
            onClick={onOpenAndroidGuide}
          />
        </div>
      </section>

      <section>
        <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Dados
        </h3>
        <div className="divide-y divide-white/10 overflow-hidden glass rounded-2xl">
          <Row
            icon={Archive}
            iconClass="bg-white/10 text-slate-200"
            title="Backup e restauro"
            subtitle="Exportar ou importar o cofre (.zip, encriptação opcional)"
            onClick={onOpenBackup}
          />
          <Row
            icon={FileSpreadsheet}
            iconClass="bg-indigo-500/15 text-indigo-300"
            title="Exportar relatório (CSV)"
            subtitle={
              count > 0
                ? `${count} garantia(s) para abrir no Excel ou Numbers`
                : 'Ainda não há garantias para exportar'
            }
            disabled={count === 0}
            onClick={() => allItems && downloadWarrantiesCsv(allItems)}
          />
          <Row
            icon={Globe}
            iconClass="bg-cobalt/15 text-cobalt"
            title={`${t.language}: ${lang === 'en' ? 'English' : 'Português'}`}
            subtitle={t.languageSub}
            onClick={() => setLang(lang === 'en' ? 'pt' : 'en')}
          />
          <Row
            icon={Sparkles}
            iconClass="bg-coral/15 text-coral"
            title={t.loadSamplesTitle}
            subtitle={t.loadSamplesSub}
            onClick={onLoadSamples}
          />
        </div>
      </section>

      <section className="glass rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-matte">Privacidade</h3>
        <ul className="mt-2 space-y-2 text-xs text-slate-300">
          <li className="flex items-start gap-2">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
            Funciona offline: faturas, imagens e leitura (OCR) ficam só neste dispositivo.
          </li>
          <li className="flex items-start gap-2">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
            Sem contas nem servidores. Usa o backup encriptado para guardar uma cópia.
          </li>
        </ul>
        <p className="mt-3 text-[11px] text-slate-400">Keeply · versão 1.3</p>
      </section>
    </div>
  );
}
