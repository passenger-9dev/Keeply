import { describe, expect, it } from 'vitest';
import {
  extractDate,
  extractInvoiceNumber,
  extractMerchantNif,
  extractPrice,
  extractStore,
  isValidNif,
  parseAmount,
  parseReceiptText,
  suggestProductName,
} from './ocrParser';

const today = new Date(2026, 11, 9);
const lines = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean);

const RECEIPT = `WORTEN - EQUIPAMENTOS PARA O LAR S.A.
Av. Exemplo 123, Lisboa
NIF: 503 630 330
FATURA SIMPLIFICADA FS 2026A12/4589
Data: 14/11/2026 15:32
1 x MONITOR LG 27UL500 4K   249,99 €
1 x CABO HDMI 2M             9,99 €
SUBTOTAL                   259,98
TOTAL IVA 23%               48,61
TOTAL                      259,98 €
MULTIBANCO                 259,98
NIF Cliente: 123456789`;

describe('parseAmount', () => {
  it('lê formatos portugueses e internacionais', () => {
    expect(parseAmount('249,99')).toBe(249.99);
    expect(parseAmount('1.234,56')).toBe(1234.56);
    expect(parseAmount('1 234,56')).toBe(1234.56);
    expect(parseAmount('1,234.56')).toBe(1234.56);
    expect(parseAmount('12.50')).toBe(12.5);
  });
});

describe('extractDate', () => {
  it('deteta DD/MM/AAAA', () => {
    expect(extractDate('Data: 14/11/2026', today)).toBe('2026-11-14');
  });
  it('deteta DD-MM-AAAA e DD.MM.AAAA', () => {
    expect(extractDate('03-02-2025', today)).toBe('2025-02-03');
    expect(extractDate('03.02.2025', today)).toBe('2025-02-03');
  });
  it('deteta AAAA-MM-DD e ano de 2 dígitos', () => {
    expect(extractDate('2025-07-01 10:00', today)).toBe('2025-07-01');
    expect(extractDate('Data 05/06/25', today)).toBe('2025-06-05');
  });
  it('ignora datas futuras e inválidas', () => {
    expect(extractDate('Válido até 31/12/2030', today)).toBeUndefined();
    expect(extractDate('31/02/2025', today)).toBeUndefined();
  });
  it('escolhe a data mais recente válida', () => {
    expect(extractDate('01/01/2024 e 10/10/2025', today)).toBe('2025-10-10');
  });
});

describe('extractPrice', () => {
  it('usa a linha TOTAL e ignora subtotal e IVA', () => {
    expect(extractPrice(lines(RECEIPT))).toBe(259.98);
  });
  it('lê "123,45 €" sem linha de total', () => {
    expect(extractPrice(['Artigo X 123,45 €', 'Outro 9,90 €'])).toBe(123.45);
  });
  it('lê milhares', () => {
    expect(extractPrice(['TOTAL A PAGAR 1.299,00 EUR'])).toBe(1299);
  });
});

describe('extractStore', () => {
  it('reconhece lojas portuguesas conhecidas', () => {
    expect(extractStore(lines(RECEIPT), RECEIPT)).toBe('Worten');
    expect(extractStore(['RADIO POPULAR'], 'RADIO POPULAR')).toBe('Radio Popular');
    expect(extractStore(['x'], 'compra na fnac chiado')).toBe('Fnac');
    expect(extractStore(['x'], 'MEDIA MARKT ALFRAGIDE')).toBe('Media Markt');
  });
  it('usa a primeira linha com texto como alternativa', () => {
    expect(extractStore(['FATURA', 'Papelaria Central Lda'], 'FATURA\nPapelaria Central Lda')).toBe(
      'Papelaria Central Lda'
    );
  });
});

describe('NIF e n.º de fatura', () => {
  it('valida NIF pelo dígito de controlo', () => {
    expect(isValidNif('503630330')).toBe(true);
    expect(isValidNif('123456789')).toBe(true);
    expect(isValidNif('123456788')).toBe(false);
  });
  it('extrai o NIF do comerciante e ignora o do cliente', () => {
    expect(extractMerchantNif(lines(RECEIPT))).toBe('503630330');
    expect(extractMerchantNif(['NIF Cliente: 123456789'])).toBeUndefined();
  });
  it('extrai o n.º do documento', () => {
    expect(extractInvoiceNumber(RECEIPT)).toBe('FS 2026A12/4589');
    expect(extractInvoiceNumber('FT AB2024/0001')).toBe('FT AB2024/0001');
    expect(extractInvoiceNumber('Fatura n.º 2024-00123')).toBe('2024-00123');
  });
});

describe('suggestProductName', () => {
  it('sugere o artigo de maior valor', () => {
    expect(suggestProductName(lines(RECEIPT))).toBe('Monitor LG 27UL500 4K');
  });
});

describe('parseReceiptText', () => {
  it('extrai todos os campos de um talão', () => {
    expect(parseReceiptText(RECEIPT, today)).toEqual({
      store: 'Worten',
      purchaseDate: '2026-11-14',
      price: 259.98,
      merchantNif: '503630330',
      invoiceNumber: 'FS 2026A12/4589',
      productSuggestion: 'Monitor LG 27UL500 4K',
    });
  });
});
