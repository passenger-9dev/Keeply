import { describe, expect, it } from 'vitest';
import { MAX_SCHEDULED, collectAlerts, currentMilestone, planReminders, reminderId } from './notifications';
import { getReturnDeadline } from '../db/warrantyService';
import { parseLaunchAction } from './launchActions';
import type { WarrantyItem } from '../types/warranty';

const base: WarrantyItem = {
  id: 'w1',
  productName: 'Portátil',
  store: 'Loja',
  category: 'Eletrónica',
  purchaseDate: '2026-06-01',
  warrantyMonths: 24,
  expiryDate: '2026-06-20',
  createdAt: '',
  updatedAt: '',
};
const now = new Date(2026, 5, 15); // 15/06/2026

describe('getReturnDeadline', () => {
  it('soma os dias de devolução à data de compra', () => {
    expect(getReturnDeadline({ purchaseDate: '2026-06-01', returnDays: 14 })).toBe('2026-06-15');
    expect(getReturnDeadline({ purchaseDate: '2026-12-25', returnDays: 14 })).toBe('2027-01-08');
    expect(getReturnDeadline({ purchaseDate: '2026-06-01' })).toBeUndefined();
  });
});

describe('currentMilestone', () => {
  it('escolhe o marco mais próximo já atingido', () => {
    expect(currentMilestone(45, [30, 7, 1, 0])).toBeUndefined();
    expect(currentMilestone(30, [30, 7, 1, 0])).toBe(30);
    expect(currentMilestone(5, [30, 7, 1, 0])).toBe(7);
    expect(currentMilestone(0, [30, 7, 1, 0])).toBe(0);
    expect(currentMilestone(-1, [30, 7, 1, 0])).toBeUndefined();
  });
});

describe('collectAlerts', () => {
  it('avisa da garantia e da devolução uma única vez por marco', () => {
    const item = { ...base, returnDays: 14 };
    const alerts = collectAlerts([item], {}, now);
    expect(alerts.map((a) => a.title)).toEqual([
      'Garantia termina em 5 dia(s)',
      'Último dia para devolver',
    ]);
    const sent = Object.fromEntries(alerts.map((a) => [a.key, true as const]));
    expect(collectAlerts([item], sent, now)).toEqual([]);
  });

  it('ignora garantias longe do fim ou expiradas', () => {
    expect(collectAlerts([{ ...base, expiryDate: '2027-01-01' }], {}, now)).toEqual([]);
    expect(collectAlerts([{ ...base, expiryDate: '2026-06-01' }], {}, now)).toEqual([]);
  });
});

describe('parseLaunchAction', () => {
  it('lê os atalhos e a partilha do Android', () => {
    expect(parseLaunchAction('?acao=nova')).toEqual({ kind: 'nova' });
    expect(parseLaunchAction('?separador=calendario')).toEqual({
      kind: 'separador',
      tab: 'calendario',
    });
    expect(parseLaunchAction('?separador=xpto')).toEqual({ kind: 'nenhuma' });
    expect(parseLaunchAction('?partilha=1')).toEqual({ kind: 'partilha' });
    expect(parseLaunchAction('?garantia=abc')).toEqual({ kind: 'garantia', id: 'abc' });
    expect(parseLaunchAction('')).toEqual({ kind: 'nenhuma' });
  });
});

describe('planReminders (app nativa)', () => {
  it('agenda só marcos futuros, às 10h, do mais próximo para o mais distante', () => {
    // Fim a 20/06, agora 15/06 00:00: o marco de 30 dias já passou; ficam 7? não (13/06), 1 (19/06) e 0 (20/06).
    const plan = planReminders([base], now);
    expect(plan.map((r) => r.at.toISOString())).toEqual([
      new Date(2026, 5, 19, 10).toISOString(),
      new Date(2026, 5, 20, 10).toISOString(),
    ]);
    expect(plan[1].title).toBe('Garantia termina hoje');
    expect(plan.every((r) => r.itemId === 'w1')).toBe(true);
  });

  it('inclui prazos de devolução e respeita o limite do iPhone', () => {
    const withReturn = { ...base, purchaseDate: '2026-06-10', returnDays: 14, expiryDate: '2028-06-10' };
    const plan = planReminders([withReturn], now);
    expect(plan.some((r) => r.title.startsWith('Devolução'))).toBe(true);
    const many = Array.from({ length: 40 }, (_, i) => ({ ...withReturn, id: `x${i}` }));
    expect(planReminders(many, now)).toHaveLength(MAX_SCHEDULED);
  });

  it('gera ids estáveis, positivos e diferentes', () => {
    expect(reminderId('g:a:2026-01-01:7')).toBe(reminderId('g:a:2026-01-01:7'));
    expect(reminderId('g:a:2026-01-01:7')).not.toBe(reminderId('g:a:2026-01-01:1'));
    expect(reminderId('x')).toBeGreaterThan(0);
    expect(reminderId('x')).toBeLessThanOrEqual(2 ** 31 - 1);
  });
});
