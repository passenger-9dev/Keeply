import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import {
  ArrowRight,
  BellRing,
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Download,
  FileLock2,
  Menu,
  ScanText,
  ShieldCheck,
  Store,
  UserX,
  WifiOff,
  X,
} from 'lucide-react';

const APP_URL = import.meta.env.BASE_URL;
const ICON_URL = `${import.meta.env.BASE_URL}keeply-icon.png`;
const BANNER_URL = `${import.meta.env.BASE_URL}keeply-banner.jpg`;

const NAV_LINKS = [
  { href: '#funcionalidades', label: 'Funcionalidades' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#privacidade', label: 'Privacidade' },
  { href: '#faq', label: 'FAQ' },
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  return promptEvent;
}

function Glow({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
    />
  );
}

function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cobalt">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-matte sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-base text-slate-400">{text}</p>}
    </div>
  );
}

/* ---------- Navbar ---------- */

function Navbar() {
  const [open, setOpen] = useState(false);
  const installPrompt = useInstallPrompt();

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/10 bg-midnight/60 px-4 py-2.5 backdrop-blur-xl">
        <a href="#topo" className="flex items-center gap-2.5">
          <img src={ICON_URL} alt="" className="h-9 w-9 rounded-xl" />
          <span className="text-lg font-bold tracking-tight text-matte">Keeply</span>
          <span className="hidden rounded-full border border-cobalt/30 bg-cobalt/10 px-2 py-0.5 text-[10px] font-semibold text-cobalt sm:inline">
            100% Offline
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-matte"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {installPrompt ? (
            <button
              type="button"
              onClick={() => installPrompt.prompt()}
              className="hidden rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cobalt/30 transition hover:bg-cobalt-dark sm:inline-flex"
            >
              Instalar PWA
            </button>
          ) : (
            <a
              href={APP_URL}
              className="hidden rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cobalt/30 transition hover:bg-cobalt-dark sm:inline-flex"
            >
              Abrir App
            </a>
          )}
          <button
            type="button"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass-strong mx-auto mt-2 max-w-6xl rounded-2xl p-2 md:hidden">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              {l.label}
            </a>
          ))}
          <a
            href={APP_URL}
            className="mt-1 block rounded-xl bg-cobalt px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Abrir App
          </a>
        </div>
      )}
    </header>
  );
}

/* ---------- Hero ---------- */

function BannerFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-linear-to-br from-midnight-light via-midnight to-midnight">
      <Glow className="-left-10 top-0 h-56 w-56 bg-cobalt/30" />
      <Glow className="-right-10 bottom-0 h-56 w-56 bg-coral/25" />
      <div className="relative flex items-center gap-5 px-6">
        <img
          src={ICON_URL}
          alt=""
          className="h-24 w-24 rounded-3xl shadow-2xl shadow-cobalt/30 sm:h-32 sm:w-32"
        />
        <div className="hidden space-y-2 sm:block">
          {[
            { name: 'Portátil 14"', badge: 'Ativa · 690d', tone: 'cobalt' },
            { name: 'Máquina de café', badge: 'Expira em 14d', tone: 'coral' },
          ].map((row) => (
            <div key={row.name} className="glass flex w-56 items-center justify-between rounded-xl px-3 py-2">
              <span className="text-xs font-semibold text-matte">{row.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  row.tone === 'cobalt' ? 'bg-cobalt/15 text-cobalt' : 'bg-coral/15 text-coral'
                }`}
              >
                {row.badge}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const [bannerFailed, setBannerFailed] = useState(false);

  return (
    <section id="topo" className="relative overflow-hidden px-4 pb-20 pt-32 sm:pt-40">
      <Glow className="-top-24 right-[-10%] h-96 w-96 bg-cobalt/25" />
      <Glow className="bottom-0 left-[-10%] h-80 w-80 bg-coral/15" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur-xl">
            <ShieldCheck className="h-3.5 w-3.5 text-cobalt" />
            Cofre local de faturas e garantias
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-matte sm:text-5xl lg:text-6xl">
            As tuas garantias sempre seguras.{' '}
            <span className="bg-linear-to-r from-cobalt to-coral bg-clip-text text-transparent">
              Sem nuvem, sem subscrições.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-slate-400 lg:mx-0">
            Guarda faturas no teu dispositivo, extrai loja, data e valor com OCR local e recebe
            alertas antes que a garantia expire.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a
              href={APP_URL}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cobalt to-cobalt-dark px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-cobalt/30 transition hover:shadow-cobalt/50 sm:w-auto"
            >
              Começar gratuitamente
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#como-funciona"
              className="inline-flex w-full items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-matte backdrop-blur-xl transition hover:border-white/30 sm:w-auto"
            >
              Ver como funciona
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-400 lg:justify-start">
            {[
              { icon: ScanText, label: 'OCR local privado' },
              { icon: WifiOff, label: 'Funciona sem internet' },
              { icon: FileLock2, label: 'Backup .zip encriptado' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon className="h-4 w-4 text-cobalt" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-linear-to-br from-cobalt/40 via-transparent to-coral/40 opacity-60 blur-2xl" />
          <div className="relative rounded-[1.75rem] border border-white/15 bg-white/[0.04] p-2 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="aspect-video overflow-hidden rounded-[1.35rem]">
              {bannerFailed ? (
                <BannerFallback />
              ) : (
                <img
                  src={BANNER_URL}
                  alt="Keeply: faturas e garantias guardadas no teu dispositivo"
                  onError={() => setBannerFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Bento ---------- */

interface BentoCardProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  text: string;
  className?: string;
  accent?: 'cobalt' | 'coral';
  children?: ReactNode;
}

function BentoCard({ icon: Icon, title, text, className = '', accent = 'cobalt', children }: BentoCardProps) {
  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition hover:border-white/25 ${className}`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
          accent === 'cobalt' ? 'bg-cobalt/15 text-cobalt' : 'bg-coral/15 text-coral'
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-matte">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
      {children}
    </article>
  );
}

function Features() {
  return (
    <section id="funcionalidades" className="relative scroll-mt-24 px-4 py-20">
      <Glow className="left-1/2 top-10 h-72 w-72 -translate-x-1/2 bg-cobalt/10" />
      <div className="relative mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="Funcionalidades"
          title="Tudo o que precisas para nunca perder uma garantia"
          text="Cinco pilares, zero servidores. O Keeply trabalha inteiramente no teu navegador."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-6">
          <BentoCard
            icon={ScanText}
            title="OCR local no dispositivo"
            text="Lê talões e faturas diretamente no navegador para preencher loja, data de compra e preço em euros — sem enviar imagens para servidores."
            className="md:col-span-4"
          >
            <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
              {[
                ['Loja', 'Loja de eletrónica'],
                ['Data', '12/03/2026'],
                ['Total', '249,99 €'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                  <p className="text-slate-500">{k}</p>
                  <p className="mt-1 truncate font-semibold text-matte">{v}</p>
                </div>
              ))}
            </div>
          </BentoCard>
          <BentoCard
            icon={CalendarPlus}
            title="Alertas no calendário (.ics)"
            text="Calcula prazos de 24, 36 meses ou personalizados e gera um lembrete 30 dias antes do fim com um clique."
            accent="coral"
            className="md:col-span-2"
          />
          <BentoCard
            icon={CloudOff}
            title="100% offline-first (PWA)"
            text="Registos e fotos comprimidas em WebP ficam guardados localmente em IndexedDB. Funciona em modo avião."
            className="md:col-span-2"
          />
          <BentoCard
            icon={FileLock2}
            title="Backup .zip com AES-GCM"
            text="Exporta e restaura todo o cofre num único ficheiro protegido por palavra-passe."
            className="md:col-span-2"
          />
          <BentoCard
            icon={UserX}
            title="Zero contas. Zero subscrições."
            text="Sem registo obrigatório, sem rastreio e sem risco de perderes acesso às tuas faturas."
            accent="coral"
            className="md:col-span-2"
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Como funciona ---------- */

function HowItWorks() {
  const steps = [
    {
      icon: Camera,
      title: 'Captura ou importa a fatura',
      text: 'Foto da câmara, imagem da galeria ou PDF — comprimido localmente.',
    },
    {
      icon: CheckCircle2,
      title: 'Confirma os dados extraídos',
      text: 'O OCR preenche loja, data e valor; editas em segundos se precisares.',
    },
    {
      icon: BellRing,
      title: 'Garantia protegida',
      text: 'Acompanha os dias restantes e exporta o alerta .ics para o teu calendário.',
    },
  ];

  return (
    <section id="como-funciona" className="scroll-mt-24 px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <SectionTitle eyebrow="Como funciona" title="Três passos. Menos de um minuto." />
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition hover:border-white/25"
            >
              <span className="absolute right-5 top-4 text-5xl font-bold text-white/5">
                {i + 1}
              </span>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cobalt/15 text-cobalt">
                <step.icon className="h-5 w-5" />
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-cobalt">
                Passo {i + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-matte">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Prévia do painel ---------- */

type DemoFilter = 'todas' | 'ativas' | 'expirar';

const DEMO_ITEMS = [
  { name: 'Monitor 27" 4K', store: 'Loja de eletrónica', status: 'ativa', badge: 'Ativa · 412d', price: '329,00 €' },
  { name: 'Máquina de Café Express', store: 'Loja de eletrodomésticos', status: 'expirar', badge: 'Expira em 14d', price: '189,90 €' },
  { name: 'Aspirador Vertical', store: 'Loja de casa', status: 'expirada', badge: 'Expirada', price: '149,00 €' },
] as const;

function DashboardPreview() {
  const [filter, setFilter] = useState<DemoFilter>('todas');
  const items = DEMO_ITEMS.filter(
    (i) =>
      filter === 'todas' ||
      (filter === 'ativas' && i.status === 'ativa') ||
      (filter === 'expirar' && i.status === 'expirar')
  );

  return (
    <section className="relative px-4 py-20">
      <Glow className="right-[10%] top-20 h-72 w-72 bg-coral/10" />
      <div className="relative mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="O teu painel"
          title="Vê de relance o que está protegido"
          text="Experimenta os filtros — é assim que o cofre aparece na app."
        />

        <div className="mx-auto mt-12 max-w-2xl rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={ICON_URL} alt="" className="h-7 w-7 rounded-lg" />
              <span className="text-sm font-semibold text-matte">O meu cofre</span>
            </div>
            <span className="text-xs text-slate-500">3 garantias</span>
          </div>

          <div role="tablist" aria-label="Filtrar garantias" className="mt-4 flex gap-2">
            {(
              [
                ['todas', 'Todas'],
                ['ativas', 'Ativas'],
                ['expirar', 'A expirar'],
              ] as [DemoFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filter === id}
                onClick={() => setFilter(id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  filter === id
                    ? 'bg-cobalt text-white shadow-lg shadow-cobalt/25'
                    : 'border border-white/10 text-slate-400 hover:border-white/25 hover:text-matte'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <ul className="mt-4 space-y-2.5">
            {items.map((item) => (
              <li
                key={item.name}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-white/20"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5">
                  <Store className="h-5 w-5 text-slate-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-matte">{item.name}</p>
                  <p className="truncate text-xs text-slate-500">{item.store}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                      item.status === 'ativa'
                        ? 'bg-cobalt/15 text-cobalt ring-cobalt/30'
                        : item.status === 'expirar'
                          ? 'bg-coral/15 text-coral ring-coral/30'
                          : 'bg-white/5 text-slate-400 ring-white/10'
                    }`}
                  >
                    {item.badge}
                  </span>
                  <span className="text-[11px] text-slate-500">{item.price}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Privacidade ---------- */

function Privacy() {
  return (
    <section id="privacidade" className="scroll-mt-24 px-4 py-20">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl sm:p-12">
        <Glow className="-right-16 -top-16 h-64 w-64 bg-cobalt/20" />
        <Glow className="-bottom-20 -left-10 h-64 w-64 bg-coral/15" />
        <div className="relative grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cobalt">Privacidade</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-matte sm:text-4xl">
              Os teus talões são só teus.
            </h2>
            <p className="mt-4 text-slate-400">
              O Keeply não tem servidor nem login. Não há base de dados na nuvem para ser
              atacada, nem conta para recuperar: as faturas, as fotos e a leitura OCR ficam no
              teu dispositivo. Quando quiseres uma cópia, exportas um ficheiro encriptado que só
              tu consegues abrir.
            </p>
          </div>
          <ul className="space-y-3">
            {[
              'Sem backend: nada é enviado para servidores',
              'Sem contas, e-mails ou palavras-passe na nuvem',
              'Sem rastreio nem publicidade',
              'Backup AES-GCM com chave derivada da tua palavra-passe',
            ].map((t) => (
              <li
                key={t}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-sm text-slate-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ_ITEMS = [
  {
    q: 'Onde ficam guardadas as minhas faturas?',
    a: 'No próprio dispositivo, na base de dados local do navegador (IndexedDB). As imagens são comprimidas em WebP para ocupar pouco espaço. Nada sai do teu telemóvel ou computador.',
  },
  {
    q: 'Preciso de internet para usar o Keeply?',
    a: 'Só na primeira abertura, para instalar a app, e na primeira leitura OCR, para descarregar os dados de idioma. A partir daí funciona totalmente offline, incluindo em modo avião.',
  },
  {
    q: 'O OCR envia as minhas fotos para algum servidor?',
    a: 'Não. O reconhecimento de texto corre no teu navegador, num processo separado, e a imagem nunca é enviada para lado nenhum.',
  },
  {
    q: 'E se mudar de telemóvel ou limpar o navegador?',
    a: 'Exporta um backup .zip (com palavra-passe opcional) e restaura-o no novo dispositivo. O restauro não duplica garantias que já existam.',
  },
  {
    q: 'Posso importar faturas em PDF?',
    a: 'Sim. A primeira página do PDF é desenhada localmente, convertida em imagem e lida pelo OCR, tal como uma fotografia.',
  },
  {
    q: 'É mesmo gratuito?',
    a: 'Sim. Não há contas, planos nem subscrições — como não há servidores, não há custos mensais para te cobrar.',
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 px-4 py-20">
      <div className="mx-auto max-w-3xl">
        <SectionTitle eyebrow="FAQ" title="Perguntas frequentes" />
        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border bg-white/[0.04] backdrop-blur-xl transition ${
                  isOpen ? 'border-cobalt/40' : 'border-white/10 hover:border-white/25'
                }`}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-matte sm:text-base"
                  >
                    {item.q}
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition ${
                        isOpen ? 'rotate-180 text-cobalt' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  hidden={!isOpen}
                  className="px-5 pb-5 text-sm leading-relaxed text-slate-400"
                >
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- CTA final e rodapé ---------- */

function FinalCta() {
  return (
    <section className="px-4 pb-20 pt-10">
      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-cobalt/25 via-white/[0.04] to-coral/20 p-10 text-center backdrop-blur-xl">
        <h2 className="text-3xl font-bold tracking-tight text-matte">
          Começa a proteger as tuas garantias hoje.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">
          Abre a app no navegador e instala-a no ecrã inicial. Sem registo, sem cartão.
        </p>
        <a
          href={APP_URL}
          className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-cobalt px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-cobalt/30 transition hover:bg-cobalt-dark"
        >
          <Download className="h-4 w-4" />
          Abrir o Keeply
        </a>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <img src={ICON_URL} alt="" className="h-8 w-8 rounded-lg" />
          <div>
            <p className="text-sm font-bold text-matte">Keeply</p>
            <p className="text-xs text-slate-500">Cofre local de faturas e garantias</p>
          </div>
        </div>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-400">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-matte">
              {l.label}
            </a>
          ))}
        </nav>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} Keeply · Feito para funcionar offline</p>
      </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <DashboardPreview />
        <Privacy />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
