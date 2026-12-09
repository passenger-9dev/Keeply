/**
 * Extração de campos a partir do texto lido por OCR numa fatura/talão
 * português. Funções puras (sem DOM) para poderem ser testadas.
 */

export interface ParsedReceipt {
  store?: string;
  purchaseDate?: string; // YYYY-MM-DD
  price?: number;
  merchantNif?: string;
  invoiceNumber?: string;
  productSuggestion?: string;
}

export const KNOWN_STORES = [
  'WORTEN',
  'FNAC',
  'MEDIA MARKT',
  'MEDIAMARKT',
  'RADIO POPULAR',
  'RÁDIO POPULAR',
  'PCDIGA',
  'GLOBALDATA',
  'AMAZON',
  'IKEA',
  'LEROY MERLIN',
  'DECATHLON',
  'APPLE',
  'CONTINENTE',
  'EL CORTE INGLES',
  'EL CORTE INGLÉS',
  'AUCHAN',
  'CONFORAMA',
  'STAPLES',
  'BOX',
  'NORAUTO',
  'AKI',
  'BRICOMARCHÉ',
  'BRICOMARCHE',
];

const HEADER_NOISE =
  /\b(FATURA|FACTURA|RECIBO|TAL[ÃA]O|NIF|NIPC|CONTRIBUINTE|ORIGINAL|DUPLICADO|C[ÓO]PIA|TEL|TELEF|WWW|HTTP|DATA)\b/i;

const NON_ITEM_LINE =
  /\b(TOTAL|SUBTOTAL|SUB-TOTAL|IVA|TAXA|INCID[ÊE]NCIA|TROCO|MULTIBANCO|MB\b|VISA|MASTERCARD|PAGAMENTO|PAGO|NUMER[ÁA]RIO|DINHEIRO|DESCONTO|ARREDONDAMENTO|CART[ÃA]O|SALDO|ATCUD|NIF|CONTRIBUINTE|ENTREGUE|VALOR A PAGAR|A PAGAR|EUR\s*$)\b/i;

function titleCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^|[\s\-/(])([a-zà-ÿ])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** Converte "1.234,56", "1 234,56", "1,234.56" ou "249,99" para número. */
export function parseAmount(raw: string): number | undefined {
  let s = raw.replace(/\s/g, '').replace(/[€]/g, '');
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > lastDot) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else {
    s = s.replace(/,/g, '');
  }
  const value = parseFloat(s);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : undefined;
}

const AMOUNT_RE = /(\d{1,3}(?:[.\s]\d{3})+[.,]\d{2}|\d+[.,]\d{2})(?!\d)/g;

export function extractStore(lines: string[], fullText: string): string | undefined {
  const upperText = fullText.toUpperCase();
  for (const store of KNOWN_STORES) {
    const re = new RegExp(`(^|[^A-ZÀ-Ý])${store.replace(/\s+/g, '\\s*')}([^A-ZÀ-Ý]|$)`);
    if (re.test(upperText)) {
      return titleCase(store);
    }
  }

  const firstMeaningfulLine = lines
    .slice(0, 6)
    .find(
      (line) =>
        line.length >= 3 &&
        /[a-zA-ZÀ-ÿ]{3,}/.test(line) &&
        !HEADER_NOISE.test(line) &&
        !/\d{2}[/\-.]\d{2}[/\-.]\d{2,4}/.test(line)
    );
  return firstMeaningfulLine?.replace(/[^\p{L}\p{N}&.\-'\s]/gu, '').trim().slice(0, 40) || undefined;
}

function isValidDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function extractDate(fullText: string, today = new Date()): string | undefined {
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const candidates: string[] = [];

  const push = (year: number, month: number, day: number) => {
    if (!isValidDate(year, month, day)) return;
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (iso <= todayIso && year >= 1990) candidates.push(iso);
  };

  // DD/MM/AAAA ou DD-MM-AAAA ou DD.MM.AAAA (também com ano de 2 dígitos)
  for (const m of fullText.matchAll(/\b(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4}|\d{2})(?!\d)/g)) {
    let year = Number(m[3]);
    if (m[3].length === 2) year += 2000;
    push(year, Number(m[2]), Number(m[1]));
  }

  // AAAA-MM-DD
  for (const m of fullText.matchAll(/\b(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})(?!\d)/g)) {
    push(Number(m[1]), Number(m[2]), Number(m[3]));
  }

  return candidates.sort().pop();
}

export function extractPrice(lines: string[]): number | undefined {
  const totalLines = lines.filter(
    (line) =>
      /\b(TOTAL|VALOR A PAGAR|A PAGAR|TOTAL A PAGAR)\b/i.test(line) &&
      !/\b(SUB-?TOTAL|TOTAL\s+(DE\s+)?IVA|S\/\s*IVA|SEM\s+IVA|IL[ÍI]QUIDO|ARTIGOS|QTD|UNIDADES)\b/i.test(line)
  );

  let best: number | undefined;
  for (const line of totalLines) {
    const matches = [...line.matchAll(AMOUNT_RE)];
    if (matches.length > 0) {
      const value = parseAmount(matches[matches.length - 1][1]);
      if (value !== undefined && (best === undefined || value > best)) best = value;
    }
  }
  if (best !== undefined) return best;

  let maxVal = 0;
  for (const line of lines) {
    for (const match of line.matchAll(
      /(\d{1,3}(?:[.\s]\d{3})+[.,]\d{2}|\d+[.,]\d{2})\s*(?:€|EUR)/gi
    )) {
      const val = parseAmount(match[1]) ?? 0;
      if (val > maxVal) maxVal = val;
    }
  }
  return maxVal > 0 ? maxVal : undefined;
}

/** Valida um NIF/NIPC português pelo dígito de controlo (módulo 11). */
export function isValidNif(nif: string): boolean {
  if (!/^\d{9}$/.test(nif)) return false;
  if (!/^[1235689]|^45|^7[0-9]|^9[0-9]/.test(nif)) return false;
  let sum = 0;
  for (let i = 0; i < 8; i++) sum += Number(nif[i]) * (9 - i);
  const remainder = sum % 11;
  const check = remainder < 2 ? 0 : 11 - remainder;
  return check === Number(nif[8]);
}

/** NIF do comerciante: o primeiro NIF válido que não seja do cliente. */
export function extractMerchantNif(lines: string[]): string | undefined {
  for (const line of lines) {
    if (/\b(CLIENTE|ADQUIRENTE|CONSUMIDOR|COMPRADOR)\b/i.test(line)) continue;
    const labeled = line.match(
      /\b(?:N\.?\s?I\.?\s?F\.?|NIPC|CONTRIBUINTE|VAT|NIF\/NIPC)\b[^\d]{0,12}(?:PT\s?)?(\d{3}\s?\d{3}\s?\d{3})(?!\d)/i
    );
    if (labeled) {
      const nif = labeled[1].replace(/\s/g, '');
      if (isValidNif(nif)) return nif;
    }
  }
  for (const line of lines) {
    if (/\b(CLIENTE|ADQUIRENTE|CONSUMIDOR)\b/i.test(line)) continue;
    const pt = line.match(/\bPT\s?(\d{9})(?!\d)/);
    if (pt && isValidNif(pt[1])) return pt[1];
  }
  return undefined;
}

/** N.º do documento: "FT 2024A/123", "FS A1/45", "FR AB2024/0001"... */
export function extractInvoiceNumber(fullText: string): string | undefined {
  const series = fullText.match(
    /\b(FT|FS|FR|NC|ND|VD|GT|GR)\s+([A-Z0-9]{1,12}(?:[-.][A-Z0-9]{1,8})?\/\d{1,8})\b/
  );
  if (series) return `${series[1]} ${series[2]}`;

  const labeled = fullText.match(
    /\b(?:FATURA|FACTURA|FATURA-RECIBO|FATURA SIMPLIFICADA|INVOICE|DOC(?:UMENTO)?)\b\s*(?:N\.?\s?[º°o]?|NO\.?|NR\.?|#)\s*[:.]?\s*([A-Z0-9][A-Z0-9/\-]{2,24})/i
  );
  if (labeled && /\d/.test(labeled[1])) return labeled[1];
  return undefined;
}

/** Sugere o artigo principal: a linha de artigo com maior valor. */
export function suggestProductName(lines: string[]): string | undefined {
  let bestName: string | undefined;
  let bestValue = 0;

  for (const line of lines) {
    if (NON_ITEM_LINE.test(line) || HEADER_NOISE.test(line)) continue;
    const amounts = [...line.matchAll(AMOUNT_RE)];
    if (amounts.length === 0) continue;
    const first = amounts[0];
    const name = line
      .slice(0, first.index)
      .replace(/^\s*\d+([.,]\d+)?\s*(x|un\.?|uni\.?)?\s+/i, '')
      .replace(/\s+\d{1,2}\s*%?\s*$/, '')
      .replace(/[^\p{L}\p{N}"'.,\-+/\s]/gu, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    const letters = name.replace(/[^\p{L}]/gu, '').length;
    if (letters < 3 || name.length > 60) continue;
    const value = parseAmount(amounts[amounts.length - 1][1]) ?? 0;
    if (value > bestValue) {
      bestValue = value;
      bestName = name;
    }
  }

  if (!bestName) return undefined;
  const isAllCaps = bestName === bestName.toUpperCase();
  return isAllCaps
    ? bestName
        .split(' ')
        .map((w) => (/\d/.test(w) || w.length <= 2 ? w : titleCase(w)))
        .join(' ')
    : bestName;
}

export function parseReceiptText(text: string, today = new Date()): ParsedReceipt {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return {
    store: extractStore(lines, text),
    purchaseDate: extractDate(text, today),
    price: extractPrice(lines),
    merchantNif: extractMerchantNif(lines),
    invoiceNumber: extractInvoiceNumber(text),
    productSuggestion: suggestProductName(lines),
  };
}
