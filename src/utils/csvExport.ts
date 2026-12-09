import type { WarrantyItem } from '../types/warranty';
import { formatDatePT, getWarrantyStatus } from '../db/warrantyService';
import { saveFile } from './platform';

const STATUS_LABEL = {
  ativa: 'Ativa',
  a_expirar: 'A expirar',
  expirada: 'Expirada',
} as const;

function csvCell(value: string): string {
  return /[";\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Relatório em CSV (separador ";", compatível com Excel PT) descarregado no dispositivo. */
export async function downloadWarrantiesCsv(items: WarrantyItem[]): Promise<void> {
  const header = [
    'Produto',
    'Loja',
    'Categoria',
    'Data de compra',
    'Garantia (meses)',
    'Fim da garantia',
    'Estado',
    'Preço (€)',
    'Notas',
  ];

  const rows = items.map((item) => [
    item.productName,
    item.store,
    item.category,
    formatDatePT(item.purchaseDate),
    String(item.warrantyMonths),
    formatDatePT(item.expiryDate),
    STATUS_LABEL[getWarrantyStatus(item.expiryDate)],
    typeof item.price === 'number' ? item.price.toFixed(2).replace('.', ',') : '',
    item.notes ?? '',
  ]);

  const content =
    '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');

  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  await saveFile(blob, `keeply-relatorio-${new Date().toISOString().split('T')[0]}.csv`, 'Relatório Keeply');
}
