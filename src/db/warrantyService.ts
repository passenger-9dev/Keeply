import { db } from './database';
import type {
  NewWarrantyInput,
  WarrantyItem,
  WarrantyStatus,
} from '../types/warranty';

/**
 * Soma meses a uma data ISO sem "transbordar" para o mês seguinte:
 * 2024-01-31 + 1 mês = 2024-02-29 (último dia de fevereiro), não março.
 */
export function calculateExpiryDate(purchaseDate: string, months: number): string {
  const [y, m, d] = purchaseDate.split('-').map(Number);
  const totalMonths = y * 12 + (m - 1) + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths - targetYear * 12; // 0-11
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const day = Math.min(d, lastDay);
  return `${String(targetYear).padStart(4, '0')}-${String(targetMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Data de hoje (calendário local do utilizador) em ISO YYYY-MM-DD. */
function localTodayISO(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getDaysRemaining(expiryDate: string, now: Date = new Date()): number {
  const today = new Date(`${localTodayISO(now)}T00:00:00Z`).getTime();
  const expiry = new Date(`${expiryDate}T00:00:00Z`).getTime();
  return Math.round((expiry - today) / (1000 * 60 * 60 * 24));
}

export function getWarrantyStatus(expiryDate: string, now: Date = new Date()): WarrantyStatus {
  const days = getDaysRemaining(expiryDate, now);
  if (days < 0) return 'expirada';
  if (days <= 30) return 'a_expirar';
  return 'ativa';
}

/** Último dia para devolver o artigo, ou undefined se não houver prazo. */
export function getReturnDeadline(item: { purchaseDate: string; returnDays?: number }): string | undefined {
  if (!item.returnDays || item.returnDays <= 0) return undefined;
  const [y, m, d] = item.purchaseDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + item.returnDays));
  return date.toISOString().split('T')[0];
}

export function formatDatePT(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export async function addWarranty(input: NewWarrantyInput): Promise<string> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  const item: WarrantyItem = {
    ...input,
    id,
    expiryDate: calculateExpiryDate(input.purchaseDate, input.warrantyMonths),
    createdAt: now,
    updatedAt: now,
  };

  await db.warranties.add(item);
  return id;
}

export async function updateWarranty(
  id: string,
  changes: Partial<NewWarrantyInput>
): Promise<void> {
  const existing = await db.warranties.get(id);
  if (!existing) return;

  const purchaseDate = changes.purchaseDate ?? existing.purchaseDate;
  const warrantyMonths = changes.warrantyMonths ?? existing.warrantyMonths;

  await db.warranties.update(id, {
    ...changes,
    expiryDate: calculateExpiryDate(purchaseDate, warrantyMonths),
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteWarranty(id: string): Promise<void> {
  await db.warranties.delete(id);
}

export async function upsertWarranties(items: WarrantyItem[]): Promise<number> {
  await db.warranties.bulkPut(items);
  return items.length;
}
