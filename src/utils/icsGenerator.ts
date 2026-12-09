import type { WarrantyItem } from '../types/warranty';
import { formatDatePT } from '../db/warrantyService';
import { saveFile } from './platform';

function toIcsDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Dobra linhas com mais de 75 octetos (RFC 5545 §3.1): continua na linha
 * seguinte começada por um espaço, sem partir caracteres UTF-8.
 */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (currentBytes + size > limit) {
      parts.push(current);
      current = '';
      currentBytes = 0;
      limit = 74; // a linha de continuação começa com um espaço
    }
    current += char;
    currentBytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function generateWarrantyIcs(item: WarrantyItem): string {
  const expiry = new Date(`${item.expiryDate}T00:00:00Z`);
  const reminder = new Date(expiry.getTime());
  reminder.setUTCDate(reminder.getUTCDate() - 30);

  const today = new Date();
  const todayUtc = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  );

  const eventDate = reminder < todayUtc ? expiry : reminder;
  const nextDay = new Date(eventDate.getTime());
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);

  const dtStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const summary = `Garantia a expirar: ${item.productName}`;
  const description = [
    `Produto: ${item.productName}`,
    `Loja: ${item.store}`,
    `Data de compra: ${formatDatePT(item.purchaseDate)}`,
    `Fim da garantia: ${formatDatePT(item.expiryDate)}`,
    item.price ? `Valor: ${item.price.toFixed(2)} €` : '',
    item.notes ? `Notas: ${item.notes}` : '',
    'Gerado pelo Keeply (Cofre Local de Garantias)',
  ]
    .filter(Boolean)
    .join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Keeply//Cofre Local de Garantias//PT',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:keeply-${item.id}@keeply.local`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${toIcsDate(eventDate)}`,
    `DTEND;VALUE=DATE:${toIcsDate(nextDay)}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(summary)}`,
    'TRIGGER:-PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .map(foldLine)
    .join('\r\n');
}

export async function downloadWarrantyIcs(item: WarrantyItem): Promise<void> {
  const content = generateWarrantyIcs(item);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const safeName = item.productName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/(^-|-$)/g, '');
  await saveFile(blob, `keeply-garantia-${safeName || item.id}.ics`, 'Adicionar ao calendário');
}
