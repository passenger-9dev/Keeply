import type { WarrantyItem } from '../types/warranty';
import { formatDatePT, getDaysRemaining, getReturnDeadline } from '../db/warrantyService';
import { isNativeApp } from './platform';
import {
  clearNativeReminders,
  requestNativeReminderPermission,
  scheduleNativeReminders,
} from './nativeReminders';

const SENT_KEY = 'keeply.notifications.sent.v1';
const ENABLED_KEY = 'keeply.notifications.enabled';

/** Marcos (dias antes) em que avisamos uma única vez. */
const WARRANTY_MILESTONES = [30, 7, 1, 0];
const RETURN_MILESTONES = [3, 1, 0];

export function notificationsSupported(): boolean {
  if (isNativeApp()) return true;
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationsEnabled(): boolean {
  if (isNativeApp()) return localStorage.getItem(ENABLED_KEY) === '1';
  return (
    notificationsSupported() &&
    Notification.permission === 'granted' &&
    localStorage.getItem(ENABLED_KEY) === '1'
  );
}

export async function enableNotifications(): Promise<boolean> {
  if (isNativeApp()) {
    const ok = await requestNativeReminderPermission();
    localStorage.setItem(ENABLED_KEY, ok ? '1' : '0');
    return ok;
  }
  if (!notificationsSupported()) return false;
  const result =
    Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  const ok = result === 'granted';
  localStorage.setItem(ENABLED_KEY, ok ? '1' : '0');
  return ok;
}

export function disableNotifications(): void {
  localStorage.setItem(ENABLED_KEY, '0');
  if (isNativeApp()) void clearNativeReminders();
}

function readSent(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(SENT_KEY) ?? '{}');
  } catch {
    return {};
  }
}

/** O marco mais próximo já atingido (ex.: faltam 5 dias → marco 7). */
export function currentMilestone(daysLeft: number, milestones: number[]): number | undefined {
  if (daysLeft < 0) return undefined;
  const reached = milestones.filter((m) => daysLeft <= m);
  return reached.length ? Math.min(...reached) : undefined;
}

export interface PendingAlert {
  key: string;
  title: string;
  body: string;
  itemId: string;
}

/** Alertas que ainda não foram mostrados (função pura, testável). */
export function collectAlerts(
  items: WarrantyItem[],
  sent: Record<string, true>,
  now: Date = new Date()
): PendingAlert[] {
  const alerts: PendingAlert[] = [];

  for (const item of items) {
    const days = getDaysRemaining(item.expiryDate, now);
    const m = currentMilestone(days, WARRANTY_MILESTONES);
    if (m !== undefined) {
      const key = `g:${item.id}:${item.expiryDate}:${m}`;
      if (!sent[key]) {
        alerts.push({
          key,
          itemId: item.id,
          title: days === 0 ? 'Garantia termina hoje' : `Garantia termina em ${days} dia(s)`,
          body: `${item.productName} · fim a ${formatDatePT(item.expiryDate)}`,
        });
      }
    }

    const returnDeadline = getReturnDeadline(item);
    if (returnDeadline) {
      const rDays = getDaysRemaining(returnDeadline, now);
      const rm = currentMilestone(rDays, RETURN_MILESTONES);
      if (rm !== undefined) {
        const key = `d:${item.id}:${returnDeadline}:${rm}`;
        if (!sent[key]) {
          alerts.push({
            key,
            itemId: item.id,
            title: rDays === 0 ? 'Último dia para devolver' : `Devolução: faltam ${rDays} dia(s)`,
            body: `${item.productName} · até ${formatDatePT(returnDeadline)}`,
          });
        }
      }
    }
  }
  return alerts;
}

/**
 * Mostra notificações do sistema para prazos próximos (ao abrir a app).
 * No Android, as notificações têm de passar pelo Service Worker.
 */
export async function runExpiryNotifications(items: WarrantyItem[]): Promise<number> {
  if (!notificationsEnabled()) return 0;
  if (isNativeApp()) return runNativeNotifications(items);
  const sent = readSent();
  const alerts = collectAlerts(items, sent);
  if (alerts.length === 0) return 0;

  const registration =
    'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;

  for (const alert of alerts.slice(0, 5)) {
    const options: NotificationOptions = {
      body: alert.body,
      icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
      badge: `${import.meta.env.BASE_URL}icons/icon-192.png`,
      tag: alert.key,
      data: { url: `${import.meta.env.BASE_URL}?garantia=${encodeURIComponent(alert.itemId)}` },
    };
    try {
      if (registration) await registration.showNotification(alert.title, options);
      else new Notification(alert.title, options);
    } catch {
      // Sem suporte neste navegador: ignora.
    }
    sent[alert.key] = true;
  }
  for (const alert of alerts) sent[alert.key] = true;
  localStorage.setItem(SENT_KEY, JSON.stringify(sent));
  return alerts.length;
}

/* ---------- App nativa (Android / iOS): avisos agendados no sistema ---------- */

/** Hora do dia a que os avisos agendados aparecem. */
export const REMINDER_HOUR = 10;
/** O iPhone guarda no máximo 64 avisos agendados por app. */
export const MAX_SCHEDULED = 60;

export interface ScheduledReminder {
  id: number;
  at: Date;
  title: string;
  body: string;
  itemId: string;
}

/** Número estável (31 bits, positivo) para identificar um aviso. */
export function reminderId(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 1 || 1;
}

function atReminderHour(isoDate: string, daysBefore: number): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d - daysBefore, REMINDER_HOUR, 0, 0, 0);
}

/**
 * Avisos futuros a agendar no telemóvel (função pura, testável): cada marco
 * de garantia e de devolução às 10h do dia certo, os mais próximos primeiro.
 */
export function planReminders(items: WarrantyItem[], now: Date = new Date()): ScheduledReminder[] {
  const out: ScheduledReminder[] = [];
  for (const item of items) {
    for (const m of WARRANTY_MILESTONES) {
      const at = atReminderHour(item.expiryDate, m);
      if (at > now) {
        out.push({
          id: reminderId(`g:${item.id}:${item.expiryDate}:${m}`),
          at,
          itemId: item.id,
          title: m === 0 ? 'Garantia termina hoje' : `Garantia termina em ${m} dia(s)`,
          body: `${item.productName} · fim a ${formatDatePT(item.expiryDate)}`,
        });
      }
    }
    const returnDeadline = getReturnDeadline(item);
    if (returnDeadline) {
      for (const m of RETURN_MILESTONES) {
        const at = atReminderHour(returnDeadline, m);
        if (at > now) {
          out.push({
            id: reminderId(`d:${item.id}:${returnDeadline}:${m}`),
            at,
            itemId: item.id,
            title: m === 0 ? 'Último dia para devolver' : `Devolução: faltam ${m} dia(s)`,
            body: `${item.productName} · até ${formatDatePT(returnDeadline)}`,
          });
        }
      }
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_SCHEDULED);
}

/**
 * Na app nativa: mostra já os avisos de hoje e agenda os próximos no sistema,
 * para chegarem mesmo com a app fechada.
 */
async function runNativeNotifications(items: WarrantyItem[]): Promise<number> {
  const sent = readSent();
  const now = new Date();
  const pending = collectAlerts(items, sent, now);
  const immediate: ScheduledReminder[] = pending.slice(0, 5).map((a) => ({
    id: reminderId(`agora:${a.key}`),
    at: new Date(now.getTime() + 2000),
    title: a.title,
    body: a.body,
    itemId: a.itemId,
  }));
  const ok = await scheduleNativeReminders([...immediate, ...planReminders(items, now)]);
  if (!ok) return 0;
  for (const a of pending) sent[a.key] = true;
  localStorage.setItem(SENT_KEY, JSON.stringify(sent));
  return immediate.length;
}
