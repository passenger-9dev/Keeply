import { describe, expect, it } from 'vitest';
import { generateWarrantyIcs } from './icsGenerator';
import type { WarrantyItem } from '../types/warranty';

const item: WarrantyItem = {
  id: 'abc-123',
  productName: 'Portátil, 14"; teste',
  store: 'Loja X',
  category: 'Eletrónica',
  purchaseDate: '2025-01-10',
  warrantyMonths: 36,
  expiryDate: '2099-01-10',
  price: 899,
  notes: 'Linha 1\nLinha 2',
  createdAt: '2025-01-10T00:00:00.000Z',
  updatedAt: '2025-01-10T00:00:00.000Z',
};

describe('generateWarrantyIcs', () => {
  const ics = generateWarrantyIcs(item);
  const icsLines = ics.split('\r\n');

  it('tem a estrutura RFC 5545 com CRLF', () => {
    expect(icsLines[0]).toBe('BEGIN:VCALENDAR');
    expect(icsLines[icsLines.length - 1]).toBe('END:VCALENDAR');
    expect(ics).toContain('VERSION:2.0');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('END:VEVENT');
    expect(ics).toContain('UID:keeply-abc-123@keeply.local');
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it('marca o lembrete 30 dias antes do fim da garantia', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20981211');
    expect(ics).toContain('DTEND;VALUE=DATE:20981212');
  });

  it('inclui um alarme', () => {
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('ACTION:DISPLAY');
    expect(ics).toContain('END:VALARM');
  });

  it('escapa vírgulas, ponto e vírgula e quebras de linha', () => {
    const unfolded = ics.replace(/\r\n /g, '');
    expect(unfolded).toContain(String.raw`SUMMARY:Garantia a expirar: Portátil\, 14"\; teste`);
    expect(unfolded).toContain(String.raw`Notas: Linha 1\nLinha 2`);
  });

  it('dobra linhas com mais de 75 octetos (RFC 5545)', () => {
    const encoder = new TextEncoder();
    for (const line of icsLines) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(icsLines.some((l) => l.startsWith(' '))).toBe(true);
  });

  it('usa a data de fim se os 30 dias já passaram', () => {
    const soon = generateWarrantyIcs({ ...item, expiryDate: '2000-01-01' });
    expect(soon).toContain('DTSTART;VALUE=DATE:20000101');
  });
});
