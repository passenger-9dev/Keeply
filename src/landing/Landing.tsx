import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Download,
  FileLock2,
  FileText,
  Globe,
  HardDrive,
  Lock,
  Menu,
  ScanText,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  UserX,
  WifiOff,
  X,
} from 'lucide-react';

const APP_URL = import.meta.env.BASE_URL;
const ICON_URL = `${import.meta.env.BASE_URL}keeply-icon.png`;
const REPO_URL = 'https://github.com/passenger-9dev/Keeply';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#preview', label: 'Preview' },
  { href: '#privacy', label: 'Privacy' },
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
      <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/25 bg-cobalt/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt">
        {eyebrow}
      </span>
      <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-matte sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
        {title}
      </h2>
      {text && <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">{text}</p>}
    </div>
  );
}

/* ---------- Navbar ---------- */

function Navbar() {
  const [open, setOpen] = useState(false);
  const installPrompt = useInstallPrompt();

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/12 bg-midnight/75 px-4 py-2.5 shadow-2xl shadow-black/40 backdrop-blur-2xl">
        <a href="#top" className="flex items-center gap-2.5">
          <img
            src={ICON_URL}
            alt=""
            className="h-9 w-9 rounded-xl ring-1 ring-white/15 shadow-lg shadow-cobalt/20"
          />
          <span className="font-display text-lg font-bold tracking-tight text-matte">Keeply</span>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            100% Offline
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-matte"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-white/25 hover:text-matte lg:inline-flex"
          >
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {installPrompt ? (
            <button
              type="button"
              onClick={() => installPrompt.prompt()}
              className="hidden items-center gap-1.5 rounded-xl bg-linear-to-r from-cobalt to-cobalt-dark px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cobalt/30 transition hover:brightness-110 sm:inline-flex"
            >
              <Download className="h-4 w-4" />
              Install PWA
            </button>
          ) : (
            <a
              href={APP_URL}
              className="hidden items-center gap-1.5 rounded-xl bg-linear-to-r from-cobalt to-cobalt-dark px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cobalt/30 transition hover:brightness-110 sm:inline-flex"
            >
              Launch App
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/12 bg-midnight-light/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-2xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-matte"
              >
                {l.label}
              </a>
            ))}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-matte"
            >
              GitHub Repository
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={APP_URL}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-cobalt to-cobalt-dark px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cobalt/25"
            >
              Launch Keeply
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------- Hero ---------- */

function HeroVaultMockup() {
  const rows = [
    {
      name: 'MacBook Air 15" M3',
      store: 'Apple Store · €1,599',
      badge: 'Active · 690d',
      tone: 'cobalt' as const,
      progress: 86,
    },
    {
      name: 'Sony WH-1000XM5',
      store: 'Electronics Hub · €329',
      badge: 'Expires in 14d',
      tone: 'coral' as const,
      progress: 14,
    },
    {
      name: 'Espresso Machine Pro',
      store: 'Home Kitchen · €249',
      badge: 'Return · 9d left',
      tone: 'emerald' as const,
      progress: 64,
    },
  ];

  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      {/* Ambient aura */}
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2.5rem] bg-linear-to-tr from-cobalt/35 via-indigo-500/10 to-coral/35 opacity-75 blur-3xl"
      />

      {/* Main glass vault card */}
      <div className="relative rounded-[2rem] border border-white/15 bg-linear-to-b from-white/[0.08] to-white/[0.02] p-2.5 shadow-2xl shadow-black/60 backdrop-blur-2xl">
        <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-midnight/95 p-5">
          {/* Top app bar */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <img
                src={ICON_URL}
                alt=""
                className="h-10 w-10 rounded-2xl ring-1 ring-white/15 shadow-md shadow-cobalt/25"
              />
              <div>
                <p className="font-display text-sm font-bold text-matte">My Warranty Vault</p>
                <p className="text-[11px] text-slate-400">IndexedDB · Encrypted locally</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt/15 px-2.5 py-1 text-[11px] font-semibold text-cobalt">
              <ShieldCheck className="h-3.5 w-3.5" />
              €2,177 covered
            </span>
          </div>

          {/* Mini stats strip */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { label: 'Active', value: '12', color: 'text-cobalt' },
              { label: 'Expiring', value: '1', color: 'text-coral' },
              { label: 'Cloud uploads', value: '0 KB', color: 'text-emerald-400' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5"
              >
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className={`font-display mt-0.5 text-lg font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Warranty items */}
          <div className="mt-4 space-y-2.5">
            {rows.map((row) => (
              <div
                key={row.name}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 transition hover:border-white/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-matte">{row.name}</p>
                    <p className="truncate text-xs text-slate-400">{row.store}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
                      row.tone === 'cobalt'
                        ? 'bg-cobalt/15 text-cobalt ring-cobalt/30'
                        : row.tone === 'coral'
                          ? 'bg-coral/15 text-coral ring-coral/30'
                          : 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30'
                    }`}
                  >
                    {row.badge}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      row.tone === 'cobalt'
                        ? 'bg-linear-to-r from-cobalt to-sky-400'
                        : row.tone === 'coral'
                          ? 'bg-linear-to-r from-coral to-amber-400'
                          : 'bg-linear-to-r from-emerald-400 to-teal-300'
                    }`}
                    style={{ width: `${row.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating OCR Scan card (top-right) */}
      <div className="animate-float-slow glass-strong absolute -right-2 -top-5 hidden w-52 rounded-2xl p-3 shadow-2xl shadow-black/50 sm:block lg:-right-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cobalt">
            <ScanText className="h-3.5 w-3.5" />
            On-device OCR
          </span>
          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            Local
          </span>
        </div>
        <div className="relative mt-2 overflow-hidden rounded-xl border border-white/10 bg-midnight/80 px-2.5 py-2 font-mono text-[10px] text-slate-300">
          <div
            aria-hidden
            className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-3 bg-linear-to-b from-cobalt/50 to-transparent"
          />
          <p className="truncate text-slate-400">INV #2026-08412</p>
          <p className="mt-0.5 flex justify-between">
            <span>TOTAL</span>
            <span className="font-semibold text-matte">€329.00</span>
          </p>
        </div>
      </div>

      {/* Floating Encryption badge (bottom-left) */}
      <div className="animate-float-delayed glass-strong absolute -bottom-5 -left-2 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-2xl shadow-black/50 sm:flex lg:-left-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral">
          <Lock className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-semibold text-matte">AES-GCM 256-bit</p>
          <p className="text-[10px] text-slate-400">Encrypted .zip backup</p>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-4 pb-20 pt-32 sm:px-6 sm:pt-40 lg:pb-28">
      {/* Architectural grid + radial spotlight */}
      <div
        aria-hidden
        className="bg-grid-subtle pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_40%,transparent_100%)]"
      />
      <Glow className="-top-32 right-[-8%] h-[28rem] w-[28rem] bg-cobalt/25" />
      <Glow className="bottom-0 left-[-10%] h-96 w-96 bg-coral/18" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-slate-200 shadow-lg shadow-black/20 backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5 text-cobalt" />
            <span>Offline-first receipt & warranty vault · Open Source</span>
          </div>

          <h1 className="font-display mt-6 text-4xl font-extrabold leading-[1.06] tracking-tight text-matte sm:text-5xl lg:text-[3.65rem]">
            Your warranties, always protected.{' '}
            <span className="bg-linear-to-r from-cobalt via-sky-300 to-coral bg-clip-text text-transparent">
              Zero cloud. Zero subscriptions.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg lg:mx-0">
            Save receipts and PDFs directly on your device, auto-extract store, date, total and tax
            ID with private on-device OCR, and get notified before warranties or return windows
            expire.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a
              href={APP_URL}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cobalt to-cobalt-dark px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-cobalt/35 transition hover:scale-[1.01] hover:shadow-cobalt/50 sm:w-auto"
            >
              Launch Keeply Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#preview"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-matte backdrop-blur-xl transition hover:border-white/30 hover:bg-white/[0.08] sm:w-auto"
            >
              Try interactive preview
            </a>
          </div>

          <ul className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-sm text-slate-400 lg:justify-start">
            {[
              { icon: ScanText, label: 'Private on-device OCR' },
              { icon: WifiOff, label: 'Works in airplane mode' },
              { icon: FileLock2, label: 'AES-GCM encrypted backups' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cobalt/15 text-cobalt">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <HeroVaultMockup />
      </div>
    </section>
  );
}

/* ---------- Highlights Strip ---------- */

function HighlightsStrip() {
  const items = [
    { value: '100%', label: 'Local Storage', sub: 'IndexedDB + WebP on device' },
    { value: '0 KB', label: 'Sent to Cloud', sub: 'No backend, no accounts' },
    { value: 'AES-GCM', label: 'Encrypted Backups', sub: 'Password-protected .zip' },
    { value: '3 Platforms', label: 'PWA, Android & iOS', sub: 'Installable & native ready' },
  ];

  return (
    <section className="px-4 pb-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 backdrop-blur-xl"
          >
            <p className="font-display text-xl font-extrabold tracking-tight text-matte sm:text-2xl">
              {item.value}
            </p>
            <p className="mt-1 text-xs font-semibold text-cobalt">{item.label}</p>
            <p className="mt-0.5 text-xs text-slate-500">{item.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Bento Features ---------- */

interface BentoCardProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  text: string;
  className?: string;
  accent?: 'cobalt' | 'coral' | 'emerald';
  children?: ReactNode;
}

function BentoCard({
  icon: Icon,
  title,
  text,
  className = '',
  accent = 'cobalt',
  children,
}: BentoCardProps) {
  const accentStyles = {
    cobalt: 'bg-cobalt/15 text-cobalt ring-cobalt/25',
    coral: 'bg-coral/15 text-coral ring-coral/25',
    emerald: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/25',
  }[accent];

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-b from-white/[0.055] to-white/[0.02] p-6 backdrop-blur-xl transition duration-300 hover:border-white/25 hover:bg-white/[0.06] ${className}`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ${accentStyles}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-display mt-5 text-lg font-bold text-matte">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
      {children}
    </article>
  );
}

function Features() {
  const bars = [38, 62, 48, 86, 54, 72, 95];

  return (
    <section id="features" className="relative scroll-mt-24 px-4 py-20 sm:px-6">
      <Glow className="left-1/2 top-16 h-80 w-80 -translate-x-1/2 bg-cobalt/12" />
      <div className="relative mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="Features"
          title="Everything you need to never lose a warranty"
          text="Engineered from the ground up to run entirely on your device — fast, private, and reliable even without a connection."
        />

        <div className="mt-14 grid gap-4 md:grid-cols-6">
          {/* Card 1: On-Device OCR */}
          <BentoCard
            icon={ScanText}
            title="Private on-device OCR for photos & PDFs"
            text="Pre-processes faded thermal receipts (grayscale + contrast boost) and runs Tesseract WebAssembly locally to extract merchant, date, total, tax ID and invoice number — zero images ever leave your device."
            className="md:col-span-4"
          >
            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              {[
                { k: 'Merchant', v: 'TechStore EU' },
                { k: 'Date', v: '12 Mar 2026' },
                { k: 'Total', v: '€249.99' },
                { k: 'Invoice #', v: 'FT 2026/841' },
              ].map((field) => (
                <div
                  key={field.k}
                  className="rounded-2xl border border-white/10 bg-midnight/60 p-3 transition group-hover:border-cobalt/30"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {field.k}
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-matte">{field.v}</p>
                </div>
              ))}
            </div>
          </BentoCard>

          {/* Card 2: Smart Reminders */}
          <BentoCard
            icon={CalendarPlus}
            title="Smart reminders & .ics export"
            text="Tracks 24-month, 36-month or custom warranties plus store return windows — with calendar (.ics) and scheduled system alerts."
            accent="coral"
            className="md:col-span-2"
          >
            <div className="mt-5 flex flex-wrap gap-2">
              {['30 days', '7 days', '1 day', 'Return window'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-coral/25 bg-coral/10 px-2.5 py-1 text-[11px] font-semibold text-coral"
                >
                  {tag}
                </span>
              ))}
            </div>
          </BentoCard>

          {/* Card 3: Offline PWA */}
          <BentoCard
            icon={CloudOff}
            title="100% offline-first (PWA)"
            text="Compressed WebP receipts, PDF renderer and OCR engine are cached locally via Service Worker. Works seamlessly in airplane mode."
            accent="emerald"
            className="md:col-span-2"
          />

          {/* Card 4: Encrypted Backups */}
          <BentoCard
            icon={FileLock2}
            title="AES-GCM encrypted .zip backups"
            text="Export your entire vault into a single password-encrypted archive, restore without duplicates, or generate CSV reports for spreadsheets."
            className="md:col-span-2"
          />

          {/* Card 5: Zero Accounts */}
          <BentoCard
            icon={UserX}
            title="Zero accounts. Zero tracking."
            text="No sign-up walls, no ads, no analytics SDKs, and no subscription fees. You own your data forever."
            accent="coral"
            className="md:col-span-2"
          />

          {/* Card 6: Spending Analytics & Budget */}
          <BentoCard
            icon={BarChart3}
            title="Spending analytics & monthly budget"
            text="Visualize purchases by category and month, track warranty health, and set an optional local spending budget with a live progress bar."
            className="md:col-span-3"
          >
            <div className="mt-5 flex h-16 items-end gap-2 rounded-2xl border border-white/[0.08] bg-midnight/60 px-4 py-3">
              {bars.map((height, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-md bg-linear-to-t from-cobalt/40 to-cobalt transition-all duration-300 group-hover:from-cobalt/60 group-hover:to-sky-300"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </BentoCard>

          {/* Card 7: Native & Mobile Ready */}
          <BentoCard
            icon={Smartphone}
            title="Installable PWA + native Android & iOS"
            text="Share receipts directly from your gallery into Keeply, use home-screen quick shortcuts, haptic feedback, and native share sheets."
            accent="emerald"
            className="md:col-span-3"
          >
            <div className="mt-5 flex flex-wrap gap-2">
              {['Share to Keeply', 'Home Shortcuts', 'Native Reminders', 'PDF & Camera'].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-xl border border-white/10 bg-midnight/60 px-3 py-1.5 text-xs font-medium text-slate-300"
                  >
                    {chip}
                  </span>
                )
              )}
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

/* ---------- How It Works ---------- */

function HowItWorks() {
  const steps = [
    {
      num: '01',
      icon: Camera,
      title: 'Snap or import your receipt',
      text: 'Take a photo with your camera, pick an image from your gallery, or import a PDF invoice. Everything is compressed locally to WebP.',
    },
    {
      num: '02',
      icon: CheckCircle2,
      title: 'Confirm extracted details',
      text: 'Private on-device OCR fills in the store, purchase date, total, tax ID and invoice number. Tweak anything in seconds.',
    },
    {
      num: '03',
      icon: BellRing,
      title: 'Relax — you are covered',
      text: 'Track remaining warranty days and return deadlines in your vault, calendar view, or system notifications.',
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="How it works"
          title="Three steps. Under a minute."
          text="Go from crumpled paper receipt to searchable, backed-up warranty record effortlessly."
        />

        <ol className="relative mt-14 grid gap-5 md:grid-cols-3">
          {/* Connecting line on desktop */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-linear-to-r from-transparent via-cobalt/40 to-transparent md:block"
          />
          {steps.map((step) => (
            <li
              key={step.title}
              className="relative rounded-3xl border border-white/10 bg-linear-to-b from-white/[0.05] to-white/[0.02] p-7 backdrop-blur-xl transition hover:border-white/25"
            >
              <span className="font-display absolute right-6 top-5 text-5xl font-extrabold text-white/[0.04]">
                {step.num}
              </span>
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-cobalt/30 bg-cobalt/15 text-cobalt shadow-lg shadow-cobalt/15">
                <step.icon className="h-5 w-5" />
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">
                Step {step.num}
              </p>
              <h3 className="font-display mt-1.5 text-lg font-bold text-matte">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Interactive Vault Preview ---------- */

type DemoFilter = 'all' | 'active' | 'expiring' | 'expired';

interface DemoItem {
  id: string;
  name: string;
  store: string;
  category: string;
  status: 'active' | 'expiring' | 'expired';
  badge: string;
  price: string;
  purchaseDate: string;
  expiryDate: string;
  invoiceNo: string;
  progress: number;
}

const DEMO_ITEMS: DemoItem[] = [
  {
    id: 'monitor',
    name: '27" 4K USB-C Studio Monitor',
    store: 'TechStore Europe',
    category: 'Electronics',
    status: 'active',
    badge: 'Active · 412d left',
    price: '€329.00',
    purchaseDate: '18 Jan 2026',
    expiryDate: '18 Jan 2029',
    invoiceNo: 'FT 2026/10482',
    progress: 78,
  },
  {
    id: 'coffee',
    name: 'Barista Espresso Machine',
    store: 'Home Appliances Co.',
    category: 'Home & Kitchen',
    status: 'expiring',
    badge: 'Expires in 14d',
    price: '€189.90',
    purchaseDate: '23 Dec 2023',
    expiryDate: '23 Dec 2026',
    invoiceNo: 'FS 2023/88210',
    progress: 12,
  },
  {
    id: 'headphones',
    name: 'Noise-Cancelling Headphones',
    store: 'Audio Lab',
    category: 'Audio',
    status: 'active',
    badge: 'Active · 680d left',
    price: '€279.00',
    purchaseDate: '04 Oct 2026',
    expiryDate: '04 Oct 2028',
    invoiceNo: 'FT 2026/49201',
    progress: 92,
  },
  {
    id: 'vacuum',
    name: 'Cordless Stick Vacuum',
    store: 'Living Store',
    category: 'Home & Kitchen',
    status: 'expired',
    badge: 'Expired',
    price: '€149.00',
    purchaseDate: '02 May 2023',
    expiryDate: '02 May 2025',
    invoiceNo: 'FS 2023/12094',
    progress: 0,
  },
];

function DashboardPreview() {
  const [filter, setFilter] = useState<DemoFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('monitor');

  const items = DEMO_ITEMS.filter((item) => {
    const matchesFilter = filter === 'all' || item.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.store.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesFilter && matchesQuery;
  });

  const selected = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  return (
    <section id="preview" className="relative scroll-mt-24 px-4 py-20 sm:px-6">
      <Glow className="right-[8%] top-20 h-80 w-80 bg-coral/12" />
      <div className="relative mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="Interactive Preview"
          title="See everything protected at a glance"
          text="Try searching, filtering, or clicking any item — this is how fast your local vault feels."
        />

        <div className="mx-auto mt-14 max-w-4xl overflow-hidden rounded-3xl border border-white/12 bg-midnight-light/85 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          {/* App window header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <div className="flex items-center gap-2">
                <img src={ICON_URL} alt="" className="h-6 w-6 rounded-lg" />
                <span className="text-sm font-semibold text-matte">Keeply Vault</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">
                {items.length} of {DEMO_ITEMS.length} items
              </span>
              <a
                href={APP_URL}
                className="inline-flex items-center gap-1 rounded-full bg-cobalt/15 px-3 py-1 font-semibold text-cobalt transition hover:bg-cobalt/25"
              >
                Open full app
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid divide-y divide-white/10 md:grid-cols-[1.25fr_0.95fr] md:divide-x md:divide-y-0">
            {/* Left pane: search, filters, list */}
            <div className="p-5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search product, store, or category..."
                  aria-label="Search sample warranties"
                  className="field pl-10"
                />
              </div>

              <div role="tablist" aria-label="Filter warranties" className="mt-3.5 flex flex-wrap gap-2">
                {(
                  [
                    ['all', 'All'],
                    ['active', 'Active'],
                    ['expiring', 'Expiring soon'],
                    ['expired', 'Expired'],
                  ] as [DemoFilter, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={filter === id}
                    onClick={() => setFilter(id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      filter === id
                        ? 'bg-cobalt text-white shadow-md shadow-cobalt/30'
                        : 'border border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-matte'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <ul className="mt-4 space-y-2.5">
                {items.length === 0 ? (
                  <li className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-500">
                    No warranties match your search.
                  </li>
                ) : (
                  items.map((item) => {
                    const isSelected = selected?.id === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                            isSelected
                              ? 'border-cobalt/50 bg-cobalt/[0.08] shadow-lg shadow-cobalt/10'
                              : 'border-white/[0.08] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-400">
                            <Store className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-matte">{item.name}</p>
                            <p className="truncate text-xs text-slate-400">{item.store}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                                item.status === 'active'
                                  ? 'bg-cobalt/15 text-cobalt ring-cobalt/30'
                                  : item.status === 'expiring'
                                    ? 'bg-coral/15 text-coral ring-coral/30'
                                    : 'bg-white/5 text-slate-400 ring-white/10'
                              }`}
                            >
                              {item.badge}
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              {item.price}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>

            {/* Right pane: selected item inspector */}
            <div className="flex flex-col justify-between bg-midnight/40 p-5">
              {selected ? (
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-cobalt">
                        {selected.category}
                      </span>
                      <h3 className="font-display mt-1 text-lg font-bold text-matte">
                        {selected.name}
                      </h3>
                      <p className="text-xs text-slate-400">{selected.store}</p>
                    </div>
                    <span className="font-display text-lg font-bold text-matte">
                      {selected.price}
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Warranty coverage</span>
                      <span className="font-semibold text-matte">{selected.badge}</span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          selected.status === 'active'
                            ? 'bg-linear-to-r from-cobalt to-sky-400'
                            : selected.status === 'expiring'
                              ? 'bg-linear-to-r from-coral to-amber-400'
                              : 'bg-slate-600'
                        }`}
                        style={{ width: `${Math.max(selected.progress, 4)}%` }}
                      />
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      ['Purchase date', selected.purchaseDate],
                      ['Warranty ends', selected.expiryDate],
                      ['Invoice #', selected.invoiceNo],
                      ['Receipt format', 'WebP · 94 KB'],
                    ].map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3"
                      >
                        <dt className="text-slate-500">{label}</dt>
                        <dd className="mt-1 font-semibold text-slate-200">{val}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Select an item to inspect its details.</p>
              )}

              <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4">
                <a
                  href={APP_URL}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cobalt px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cobalt/25 transition hover:bg-cobalt-dark"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Add your own receipts
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Privacy Architecture ---------- */

function Privacy() {
  const guarantees = [
    {
      title: 'Zero backend servers',
      desc: 'No cloud database to breach or shut down. Every byte stays in your device’s IndexedDB.',
    },
    {
      title: 'Zero accounts or logins',
      desc: 'No email verification, no passwords stored on third-party servers, and zero tracking pixels.',
    },
    {
      title: 'Local OCR & PDF rendering',
      desc: 'Tesseract WebAssembly and PDF.js execute inside your browser — receipts never leave your device.',
    },
    {
      title: 'AES-GCM 256-bit backups',
      desc: 'Export an encrypted .zip file with a key derived from your passphrase whenever you want a copy.',
    },
  ];

  return (
    <section id="privacy" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-white/12 bg-linear-to-br from-white/[0.06] via-white/[0.03] to-transparent p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-12 lg:p-14">
        <Glow className="-right-20 -top-20 h-72 w-72 bg-cobalt/25" />
        <Glow className="-bottom-24 -left-16 h-72 w-72 bg-coral/18" />

        <div className="relative grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/30 bg-cobalt/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt">
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy by Architecture
            </span>
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-matte sm:text-4xl">
              Your receipts belong only to you.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              Most receipt apps upload your purchase history to their cloud so they can sell
              subscriptions or profile your spending. Keeply takes the opposite path: there is no
              server at all. Everything runs on your hardware, and you hold the only encryption key.
            </p>
            <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-midnight/60 px-4 py-3 text-xs text-slate-300">
              <HardDrive className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>100% open-source codebase — inspect every line on GitHub.</span>
            </div>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {guarantees.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-midnight/65 p-4 backdrop-blur-xl transition hover:border-cobalt/35"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cobalt/15 text-cobalt">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-matte">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Cross-Platform ---------- */

function Platforms() {
  const platforms = [
    {
      icon: Globe,
      name: 'Web & Installable PWA',
      badge: 'Instant',
      desc: 'Open right in Chrome, Safari, Firefox or Edge and add it to your home screen for a full-screen offline experience.',
      cta: 'Open Web App',
      href: APP_URL,
      external: false,
    },
    {
      icon: Smartphone,
      name: 'Android (.apk)',
      badge: 'Ready to install',
      desc: 'Supports Android Share Target ("Share to Keeply"), icon shortcuts, scheduled system alerts and native share sheets.',
      cta: 'Download Android APK',
      href: `${REPO_URL}/releases/latest`,
      external: true,
    },
    {
      icon: Smartphone,
      name: 'iOS (.ipa / Xcode)',
      badge: 'Sideload or Xcode',
      desc: 'Native iPhone app with scheduled local notifications at 10 AM, haptic feedback, AirDrop & Files export.',
      cta: 'Download iOS IPA',
      href: `${REPO_URL}/releases/latest`,
      external: true,
    },
  ];

  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          eyebrow="Everywhere you are"
          title="Use instantly on the web, or build native"
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {platforms.map((p) => (
            <div
              key={p.name}
              className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl transition hover:border-white/25"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cobalt/15 text-cobalt">
                    <p.icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                    {p.badge}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-lg font-bold text-matte">{p.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.desc}</p>
              </div>
              <a
                href={p.href}
                target={p.external ? '_blank' : undefined}
                rel={p.external ? 'noreferrer' : undefined}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt transition hover:text-sky-300"
              >
                {p.cta}
                {p.external ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" />
                )}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ_ITEMS = [
  {
    q: 'Where are my receipts and warranty records stored?',
    a: 'Directly on your own device using your browser’s local IndexedDB storage (via Dexie.js). Receipt photos are automatically compressed into lightweight WebP images so they take minimal space. Nothing ever leaves your phone or computer.',
  },
  {
    q: 'Do I need an internet connection to use Keeply?',
    a: 'Only on the very first visit to install the app, and once on your first OCR scan to download the language models. After that, Keeply works 100% offline — including in airplane mode.',
  },
  {
    q: 'Does OCR send my receipt photos to an external server?',
    a: 'Never. Text recognition runs inside a local WebAssembly worker powered by Tesseract.js directly in your browser. Your images are never uploaded anywhere.',
  },
  {
    q: 'What happens if I switch phones or clear my browser data?',
    a: 'Export an encrypted .zip backup protected with your own passphrase and restore it on your new device in seconds. Smart deduplication ensures existing warranties are never duplicated.',
  },
  {
    q: 'Can I import PDF invoices as well as photos?',
    a: 'Yes. Keeply renders the first page of your PDF locally with PDF.js, compresses it, and runs OCR on it just like a camera photo.',
  },
  {
    q: 'Is Keeply really free?',
    a: 'Yes — completely free and open source. Because Keeply has no cloud servers or backend infrastructure, there are no monthly hosting bills to pass on to you.',
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <SectionTitle eyebrow="FAQ" title="Frequently asked questions" />
        <div className="mt-12 space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border bg-white/[0.035] backdrop-blur-xl transition ${
                  isOpen ? 'border-cobalt/45 bg-white/[0.05]' : 'border-white/10 hover:border-white/25'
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
                      className={`h-5 w-5 shrink-0 text-slate-400 transition duration-200 ${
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

/* ---------- Final CTA & Footer ---------- */

function FinalCta() {
  return (
    <section className="px-4 pb-24 pt-10 sm:px-6">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-white/15 bg-linear-to-br from-cobalt/30 via-midnight-light/90 to-coral/25 p-10 text-center shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-14">
        <Glow className="-left-16 -top-16 h-64 w-64 bg-cobalt/30" />
        <Glow className="-bottom-16 -right-16 h-64 w-64 bg-coral/25" />

        <div className="relative">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-matte sm:text-4xl">
            Start protecting your warranties today.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
            Open Keeply straight in your browser and install it to your home screen. No sign-up, no
            credit card, no cloud lock-in.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={APP_URL}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-cobalt px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-cobalt/35 transition hover:bg-cobalt-dark sm:w-auto"
            >
              <Download className="h-4 w-4" />
              Launch Keeply
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-matte transition hover:border-white/30 hover:bg-white/10 sm:w-auto"
            >
              View on GitHub
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <img src={ICON_URL} alt="" className="h-8 w-8 rounded-xl ring-1 ring-white/10" />
          <div>
            <p className="font-display text-sm font-bold text-matte">Keeply</p>
            <p className="text-xs text-slate-500">Offline-first receipt & warranty vault</p>
          </div>
        </div>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition hover:text-matte">
              {l.label}
            </a>
          ))}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-matte"
          >
            GitHub
          </a>
        </nav>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Keeply · Built to work offline
        </p>
      </div>
      <p className="mx-auto mt-6 max-w-6xl border-t border-white/5 pt-5 text-center text-[11px] leading-relaxed text-slate-500 sm:text-left">
        Disclaimer: Keeply is provided &ldquo;as is&rdquo; without warranty of any kind. Data is
        stored locally on your device — please keep regular encrypted backups and retain original
        receipts where legally required. OCR results should always be verified manually.
      </p>
    </footer>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <HighlightsStrip />
        <Features />
        <HowItWorks />
        <DashboardPreview />
        <Privacy />
        <Platforms />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
