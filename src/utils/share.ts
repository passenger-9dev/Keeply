import type { WarrantyItem } from '../types/warranty';
import { formatDatePT, getReturnDeadline } from '../db/warrantyService';
import { formatEUR } from './format';
import { isNativeApp, nativeShare } from './platform';

export { haptic } from './platform';

export function warrantySummaryText(item: WarrantyItem): string {
  const returnDeadline = getReturnDeadline(item);
  return [
    `${item.productName} (${item.store})`,
    `Compra: ${formatDatePT(item.purchaseDate)}`,
    `Garantia até: ${formatDatePT(item.expiryDate)} (${item.warrantyMonths} meses)`,
    returnDeadline ? `Devolução até: ${formatDatePT(returnDeadline)}` : '',
    typeof item.price === 'number' ? `Valor: ${formatEUR(item.price)}` : '',
    item.notes ? `Notas: ${item.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Partilha a garantia (texto + foto da fatura) pela folha de partilha do
 * telemóvel (WhatsApp, e-mail, Drive...). Sem suporte, copia o texto.
 * Devolve 'shared', 'copied' ou 'cancelled'.
 */
export async function shareWarranty(item: WarrantyItem): Promise<'shared' | 'copied' | 'cancelled'> {
  const text = warrantySummaryText(item);
  const title = `Garantia: ${item.productName}`;
  const safe = item.productName.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/(^-|-$)/g, '');

  if (isNativeApp()) {
    const file = item.imageBlob
      ? { blob: item.imageBlob, name: `fatura-${safe || item.id}.webp` }
      : undefined;
    return (await nativeShare(title, text, file)) ? 'shared' : 'cancelled';
  }

  if (navigator.share) {
    const data: ShareData = { title, text };
    if (item.imageBlob) {
      const file = new File([item.imageBlob], `fatura-${safe || item.id}.webp`, {
        type: item.imageBlob.type || 'image/webp',
      });
      if (navigator.canShare?.({ files: [file] })) data.files = [file];
    }
    try {
      await navigator.share(data);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    }
  }

  await navigator.clipboard?.writeText(text);
  return 'copied';
}
