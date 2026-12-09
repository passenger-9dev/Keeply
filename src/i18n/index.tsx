import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { WarrantyCategory } from '../types/warranty';

export type AppLang = 'en' | 'pt';

const LANG_KEY = 'keeply.lang';

function detectInitialLang(): AppLang {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang')?.toLowerCase();
  if (queryLang === 'en' || queryLang === 'pt') {
    try {
      localStorage.setItem(LANG_KEY, queryLang);
    } catch {
      // ignore
    }
    return queryLang;
  }
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'pt') return saved;
  } catch {
    // ignore
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

const MONTHS: Record<AppLang, string[]> = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  pt: [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ],
};

const MONTHS_SHORT: Record<AppLang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
};

const WEEKDAYS_SHORT: Record<AppLang, string[]> = {
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  pt: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
};

const CATEGORY_LABELS: Record<AppLang, Record<WarrantyCategory, string>> = {
  en: {
    Eletrónica: 'Electronics',
    Eletrodomésticos: 'Appliances',
    'Casa & Jardim': 'Home & Garden',
    Automóvel: 'Automotive',
    Outro: 'Other',
  },
  pt: {
    Eletrónica: 'Eletrónica',
    Eletrodomésticos: 'Eletrodomésticos',
    'Casa & Jardim': 'Casa & Jardim',
    Automóvel: 'Automóvel',
    Outro: 'Outro',
  },
};

export const STRINGS = {
  en: {
    tabVault: 'Vault',
    tabStats: 'Stats',
    tabCalendar: 'Calendar',
    tabMore: 'More',
    newWarranty: 'New warranty',
    backup: 'Backup',
    backupAria: 'Backup and restore',
    headerVaultSub: 'Local vault · 100% offline',
    headerStatsTitle: 'Statistics',
    headerStatsSub: 'Purchases by category and month',
    headerCalendarTitle: 'Calendar',
    headerCalendarSub: 'Warranty deadlines and purchases',
    headerMoreTitle: 'More',
    headerMoreSub: 'Budget, data and privacy',
    loadingVault: 'Loading local vault...',
    loading: 'Loading...',
    emptyTitle: 'Your vault is still empty',
    emptyText:
      'Add your first receipt to track warranty deadlines, view purchase statistics and get reminders — all offline.',
    addReceipt: 'Add receipt',
    loadSample: 'Load example',
    protectedValue: 'Value covered by warranty',
    active: 'Active',
    expiring: 'Expiring',
    expired: 'Expired',
    all: 'All',
    allCategories: 'All categories',
    expiringAlertTitle: 'Heads up: warranties expiring soon',
    today: 'Today',
    daysUnit: 'days',
    returnsTitle: 'Still within return window',
    until: 'until',
    searchPlaceholder: 'Search product, store or notes...',
    sortLabel: 'Sort',
    sortExpiry: 'Expiring soonest',
    sortRecent: 'Most recent',
    sortPrice: 'Highest value',
    noResults: 'No results found',
    noResultsHint: 'Try adjusting your search or selected filters.',
    expiresLabel: 'Expires',
    expiredBadge: 'Expired',
    expiresToday: 'Expires today',
    expiresIn: (d: number) => `Expires in ${d}d`,
    activeDays: (d: number) => `Active · ${d}d`,
    setMonthlyBudget: 'Set monthly budget',
    budgetHint: (spent: string, period: string) =>
      `You spent ${spent} in ${period}. Set a limit to track your spending.`,
    budgetTitle: (period: string) => `Purchase budget · ${period}`,
    change: 'Change',
    overBudget: (amt: string) => `${amt} over`,
    remainingBudget: (amt: string) => `${amt} left`,
    monthly: 'Monthly',
    annual: 'Annual',
    spent: 'Spent',
    purchases: 'Purchases',
    average: 'Average',
    byCategory: 'Purchases by category',
    noPurchasesInPeriod: 'No purchases recorded in this period.',
    total: 'Total',
    byMonth: (year: number) => `Purchases by month · ${year}`,
    currentStatus: 'Current status of these warranties',
    prev: 'Previous',
    next: 'Next',
    warrantyEnd: 'Warranty end',
    purchase: 'Purchase',
    expiringOn: (date: string) => `Warranties ending on ${date}`,
    expiringIn: (m: string) => `Warranties ending in ${m}`,
    noExpiringPeriod: 'No warranties expire in this period.',
    addIcsTitle: 'Add calendar reminder (.ics)',
    purchasesOnDay: 'Purchases on this day',
    purchasesIn: (m: string) => `Purchases in ${m}`,
    noPurchases: 'No purchases recorded.',
    language: 'Language',
    languageSub: 'Switch between English and Portuguese',
    loadSamplesTitle: 'Add sample data',
    loadSamplesSub: 'Sample warranties to explore charts and calendar',
    toastSaved: 'Warranty saved to vault.',
    toastUpdated: 'Changes saved.',
    toastSampleCreated: 'Example created — feel free to edit it.',
    toastSamplesAdded: (n: number) => `${n} sample warranties added.`,
    toastBudgetUpdated: 'Budget updated.',
    toastBudgetRemoved: 'Budget removed.',
    toastShareError: 'Could not receive the shared file.',
  },
  pt: {
    tabVault: 'Cofre',
    tabStats: 'Estatísticas',
    tabCalendar: 'Calendário',
    tabMore: 'Mais',
    newWarranty: 'Nova garantia',
    backup: 'Backup',
    backupAria: 'Backup e restauro',
    headerVaultSub: 'Cofre local · 100% offline',
    headerStatsTitle: 'Estatísticas',
    headerStatsSub: 'Compras por categoria e por mês',
    headerCalendarTitle: 'Calendário',
    headerCalendarSub: 'Fins de garantia e compras',
    headerMoreTitle: 'Mais',
    headerMoreSub: 'Orçamento, dados e privacidade',
    loadingVault: 'A carregar cofre local...',
    loading: 'A carregar...',
    emptyTitle: 'O teu cofre ainda está vazio',
    emptyText:
      'Adiciona a tua primeira fatura para acompanhar o prazo de garantia, ver estatísticas de compras e receber lembretes — tudo offline.',
    addReceipt: 'Adicionar fatura',
    loadSample: 'Carregar exemplo',
    protectedValue: 'Valor protegido por garantia',
    active: 'Ativas',
    expiring: 'A expirar',
    expired: 'Expiradas',
    all: 'Todas',
    allCategories: 'Todas as categorias',
    expiringAlertTitle: 'Atenção: garantias a terminar',
    today: 'Hoje',
    daysUnit: 'dias',
    returnsTitle: 'Ainda podes devolver',
    until: 'até',
    searchPlaceholder: 'Pesquisar produto, loja ou notas...',
    sortLabel: 'Ordenar',
    sortExpiry: 'Expira primeiro',
    sortRecent: 'Compra recente',
    sortPrice: 'Maior valor',
    noResults: 'Nenhum resultado encontrado',
    noResultsHint: 'Tenta ajustar a pesquisa ou os filtros selecionados.',
    expiresLabel: 'Validade',
    expiredBadge: 'Expirada',
    expiresToday: 'Expira hoje',
    expiresIn: (d: number) => `Expira em ${d}d`,
    activeDays: (d: number) => `Ativa · ${d}d`,
    setMonthlyBudget: 'Definir orçamento mensal',
    budgetHint: (spent: string, period: string) =>
      `Gastaste ${spent} em compras em ${period}. Define um limite para acompanhar.`,
    budgetTitle: (period: string) => `Orçamento de compras · ${period}`,
    change: 'Alterar',
    overBudget: (amt: string) => `${amt} acima`,
    remainingBudget: (amt: string) => `${amt} disponível`,
    monthly: 'Mensal',
    annual: 'Anual',
    spent: 'Gasto',
    purchases: 'Compras',
    average: 'Média',
    byCategory: 'Compras por categoria',
    noPurchasesInPeriod: 'Sem compras registadas neste período.',
    total: 'Total',
    byMonth: (year: number) => `Compras por mês · ${year}`,
    currentStatus: 'Estado atual destas garantias',
    prev: 'Anterior',
    next: 'Seguinte',
    warrantyEnd: 'Fim de garantia',
    purchase: 'Compra',
    expiringOn: (date: string) => `Garantias que terminam a ${date}`,
    expiringIn: (m: string) => `Garantias que terminam em ${m}`,
    noExpiringPeriod: 'Nenhuma garantia termina neste período.',
    addIcsTitle: 'Adicionar lembrete ao calendário (.ics)',
    purchasesOnDay: 'Compras neste dia',
    purchasesIn: (m: string) => `Compras em ${m}`,
    noPurchases: 'Sem compras registadas.',
    language: 'Idioma',
    languageSub: 'Alternar entre Inglês e Português',
    loadSamplesTitle: 'Adicionar dados de exemplo',
    loadSamplesSub: 'Garantias fictícias para experimentar gráficos e calendário',
    toastSaved: 'Garantia guardada no cofre.',
    toastUpdated: 'Alterações guardadas.',
    toastSampleCreated: 'Exemplo criado — edita-o à vontade.',
    toastSamplesAdded: (n: number) => `${n} garantias de exemplo adicionadas.`,
    toastBudgetUpdated: 'Orçamento atualizado.',
    toastBudgetRemoved: 'Orçamento removido.',
    toastShareError: 'Não foi possível receber o ficheiro partilhado.',
  },
} as const;

type Strings = (typeof STRINGS)[AppLang];

interface I18nContextValue {
  lang: AppLang;
  setLang: (next: AppLang) => void;
  t: Strings;
  months: string[];
  monthsShort: string[];
  weekdaysShort: string[];
  categoryLabel: (cat: WarrantyCategory) => string;
  formatCurrency: (value: number, compact?: boolean) => string;
  formatDate: (iso: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(detectInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-PT';
  }, [lang]);

  function setLang(next: AppLang) {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore
    }
  }

  const locale = lang === 'en' ? 'en-IE' : 'pt-PT';
  const formatCurrency = (value: number, compact = false) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: compact ? 0 : 2,
    }).format(value || 0);

  const formatDate = (iso: string) => {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    if (!y || !m || !d) return iso;
    return lang === 'en' ? `${y}-${m}-${d}` : `${d}/${m}/${y}`;
  };

  const value: I18nContextValue = {
    lang,
    setLang,
    t: STRINGS[lang],
    months: MONTHS[lang],
    monthsShort: MONTHS_SHORT[lang],
    weekdaysShort: WEEKDAYS_SHORT[lang],
    categoryLabel: (cat) => CATEGORY_LABELS[lang][cat] ?? cat,
    formatCurrency,
    formatDate,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within LanguageProvider');
  }
  return ctx;
}
