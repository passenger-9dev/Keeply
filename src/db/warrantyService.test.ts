import { describe, expect, it } from 'vitest';
import {
  calculateExpiryDate,
  formatDatePT,
  getDaysRemaining,
  getWarrantyStatus,
} from './warrantyService';

describe('calculateExpiryDate', () => {
  it('soma meses numa data comum', () => {
    expect(calculateExpiryDate('2024-03-15', 24)).toBe('2026-03-15');
    expect(calculateExpiryDate('2023-11-10', 3)).toBe('2024-02-10');
  });

  it('não transborda no fim do mês (31 → último dia)', () => {
    expect(calculateExpiryDate('2024-01-31', 1)).toBe('2024-02-29');
    expect(calculateExpiryDate('2023-01-31', 1)).toBe('2023-02-28');
    expect(calculateExpiryDate('2024-03-31', 1)).toBe('2024-04-30');
    expect(calculateExpiryDate('2024-08-31', 3)).toBe('2024-11-30');
  });

  it('trata dias 29 e 30 em fevereiro', () => {
    expect(calculateExpiryDate('2024-01-30', 1)).toBe('2024-02-29');
    expect(calculateExpiryDate('2025-01-29', 1)).toBe('2025-02-28');
    expect(calculateExpiryDate('2023-12-29', 2)).toBe('2024-02-29');
  });

  it('respeita anos bissextos', () => {
    expect(calculateExpiryDate('2024-02-29', 12)).toBe('2025-02-28');
    expect(calculateExpiryDate('2024-02-29', 48)).toBe('2028-02-29');
    expect(calculateExpiryDate('2020-02-29', 36)).toBe('2023-02-28');
  });

  it('atravessa anos', () => {
    expect(calculateExpiryDate('2024-12-31', 1)).toBe('2025-01-31');
    expect(calculateExpiryDate('2024-12-31', 2)).toBe('2025-02-28');
    expect(calculateExpiryDate('2024-06-15', 36)).toBe('2027-06-15');
  });
});

describe('getWarrantyStatus', () => {
  const now = new Date(2026, 5, 15, 10, 30); // 15/06/2026

  it('ativa com mais de 30 dias', () => {
    expect(getWarrantyStatus('2026-08-01', now)).toBe('ativa');
    expect(getDaysRemaining('2026-07-16', now)).toBe(31);
    expect(getWarrantyStatus('2026-07-16', now)).toBe('ativa');
  });

  it('a expirar entre 0 e 30 dias', () => {
    expect(getWarrantyStatus('2026-07-15', now)).toBe('a_expirar');
    expect(getWarrantyStatus('2026-06-15', now)).toBe('a_expirar');
    expect(getDaysRemaining('2026-06-15', now)).toBe(0);
  });

  it('expirada antes de hoje', () => {
    expect(getWarrantyStatus('2026-06-14', now)).toBe('expirada');
    expect(getDaysRemaining('2026-06-14', now)).toBe(-1);
  });
});

describe('formatDatePT', () => {
  it('converte ISO para DD/MM/AAAA', () => {
    expect(formatDatePT('2026-03-09')).toBe('09/03/2026');
    expect(formatDatePT('')).toBe('—');
  });
});
