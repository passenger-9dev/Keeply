import { useState } from 'react';
import { CheckCircle2, Smartphone } from 'lucide-react';
import { Dialog } from './Dialog';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { getPlatform, isIosBrowser, isNativeApp, isStandalone } from '../utils/platform';

interface AndroidGuideModalProps {
  onClose: () => void;
}

type Os = 'android' | 'ios';

const STEPS: Record<Os, { title: string; text: string }[]> = {
  android: [
    {
      title: 'Abre o Keeply no Chrome do telemóvel',
      text: 'O endereço tem de começar por https:// (por exemplo, depois de publicares a pasta da app num alojamento gratuito).',
    },
    {
      title: 'Toca em ⋮ → "Instalar app" (ou "Adicionar ao ecrã principal")',
      text: 'O ícone do Keeply aparece junto das outras apps e abre em ecrã inteiro, sem barra do navegador.',
    },
    {
      title: 'Abre-o uma vez com internet',
      text: 'Fica tudo guardado no telemóvel. Lê uma fatura para descarregar os dados da leitura automática — depois funciona em modo avião.',
    },
    {
      title: 'Experimenta as funções do Android',
      text: 'Mantém o dedo no ícone para os atalhos (Nova garantia, Calendário). Na galeria, escolhe uma foto ou PDF → Partilhar → Keeply. Ativa as notificações em "Mais".',
    },
  ],
  ios: [
    {
      title: 'Abre o Keeply no Safari do iPhone',
      text: 'O endereço tem de começar por https://. Tem de ser o Safari: é o único que instala apps no ecrã principal.',
    },
    {
      title: 'Toca em Partilhar (□↑) → "Adicionar ao ecrã principal"',
      text: 'O ícone do Keeply aparece no ecrã principal e abre em ecrã inteiro, como uma app.',
    },
    {
      title: 'Abre-o pelo ícone, uma vez com internet',
      text: 'Lê uma fatura para descarregar os dados da leitura automática — depois funciona em modo avião.',
    },
    {
      title: 'Ativa os avisos em "Mais"',
      text: 'No iPhone (iOS 16.4 ou mais recente) os avisos só funcionam com o Keeply aberto pelo ícone do ecrã principal.',
    },
  ],
};

const NATIVE_FEATURES: Record<Os, string> = {
  android:
    'Estás a usar a app Android do Keeply. Os avisos de fim de garantia e de devolução ficam agendados no telemóvel e chegam mesmo com a app fechada. Exportar backup, CSV ou calendário abre a folha de partilha para guardares onde quiseres.',
  ios: 'Estás a usar a app iPhone do Keeply. Os avisos de fim de garantia e de devolução ficam agendados no iPhone e chegam mesmo com a app fechada. Exportar backup, CSV ou calendário abre a folha de partilha ("Guardar em Ficheiros", AirDrop, e-mail).',
};

export function AndroidGuideModal({ onClose }: AndroidGuideModalProps) {
  const { canInstall, installed, install } = useInstallPrompt();
  const native = isNativeApp();
  const platform = getPlatform();
  const [os, setOs] = useState<Os>(
    platform === 'ios' || (platform === 'web' && isIosBrowser()) ? 'ios' : 'android'
  );
  const alreadyInstalled = installed || isStandalone();

  return (
    <Dialog
      title={
        <span className="inline-flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-cobalt" />
          Usar no telemóvel
        </span>
      }
      titleId="android-title"
      onClose={onClose}
    >
      {native ? (
        <p className="flex items-start gap-2 rounded-xl bg-cobalt/10 p-3 text-sm leading-relaxed text-blue-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {NATIVE_FEATURES[os]}
        </p>
      ) : (
        <>
          <div role="tablist" aria-label="Sistema do telemóvel" className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1">
            {(['android', 'ios'] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={os === value}
                onClick={() => setOs(value)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  os === value ? 'bg-cobalt text-white shadow' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {value === 'android' ? 'Android' : 'iPhone'}
              </button>
            ))}
          </div>

          {alreadyInstalled ? (
            <p className="mb-4 flex items-center gap-2 rounded-xl bg-cobalt/10 p-3 text-sm text-blue-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />O Keeply já está instalado neste dispositivo.
            </p>
          ) : (
            canInstall &&
            os === 'android' && (
              <button
                type="button"
                onClick={install}
                className="mb-4 w-full rounded-xl bg-cobalt px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cobalt/25 hover:bg-cobalt-dark"
              >
                Instalar o Keeply agora
              </button>
            )
          )}

          <ol className="space-y-3">
            {STEPS[os].map((step, i) => (
              <li key={step.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cobalt/15 text-xs font-bold text-cobalt">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-matte">{step.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[11px] text-slate-500">
            Também há apps nativas para Android e iPhone (pastas android e ios do projeto), com avisos
            que chegam mesmo com a app fechada.
          </p>
        </>
      )}
      <p className="mt-4 text-[11px] text-slate-500">
        Os dados ficam só no telemóvel onde os guardas. Para passar faturas de um aparelho para outro,
        usa Backup → Exportar num e Restaurar no outro.
      </p>
    </Dialog>
  );
}
