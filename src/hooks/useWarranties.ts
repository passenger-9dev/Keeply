import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { getWarrantyStatus } from '../db/warrantyService';
import type { WarrantyItem, WarrantyStatus } from '../types/warranty';

export type WarrantySort = 'expiry' | 'recent' | 'price';

export interface WarrantyStats {
  total: number;
  ativas: number;
  aExpirar: number;
  expiradas: number;
  totalValue: number;
}

/** Todas as garantias do cofre, ordenadas por data de expiração (reativo). */
export function useAllWarranties(): WarrantyItem[] | undefined {
  return useLiveQuery(() => db.warranties.orderBy('expiryDate').toArray(), []);
}

export function computeStats(allItems: WarrantyItem[]): WarrantyStats {
  let ativas = 0;
  let aExpirar = 0;
  let expiradas = 0;
  let totalValue = 0;

  for (const item of allItems) {
    const st = getWarrantyStatus(item.expiryDate);
    if (st === 'ativa') ativas++;
    else if (st === 'a_expirar') aExpirar++;
    else expiradas++;

    if (st !== 'expirada' && typeof item.price === 'number') {
      totalValue += item.price;
    }
  }

  return { total: allItems.length, ativas, aExpirar, expiradas, totalValue };
}

export function filterWarranties(
  allItems: WarrantyItem[],
  searchQuery = '',
  categoryFilter = 'Todas',
  statusFilter: 'Todas' | WarrantyStatus = 'Todas',
  sort: WarrantySort = 'expiry'
): WarrantyItem[] {
  const query = searchQuery.trim().toLowerCase();

  const filtered = allItems.filter((item) => {
    if (categoryFilter !== 'Todas' && item.category !== categoryFilter) {
      return false;
    }
    if (statusFilter !== 'Todas' && getWarrantyStatus(item.expiryDate) !== statusFilter) {
      return false;
    }
    if (query) {
      const match =
        item.productName.toLowerCase().includes(query) ||
        item.store.toLowerCase().includes(query) ||
        (item.notes?.toLowerCase().includes(query) ?? false);
      if (!match) return false;
    }
    return true;
  });

  if (sort === 'recent') {
    filtered.sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  } else if (sort === 'price') {
    filtered.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  }
  // 'expiry' já vem ordenado pela base de dados.

  return filtered;
}

export function useWarranties(
  searchQuery = '',
  categoryFilter = 'Todas',
  statusFilter: 'Todas' | WarrantyStatus = 'Todas',
  sort: WarrantySort = 'expiry'
) {
  const allItems = useAllWarranties();

  if (!allItems) {
    return {
      items: undefined,
      allItems: undefined,
      stats: { total: 0, ativas: 0, aExpirar: 0, expiradas: 0, totalValue: 0 },
    };
  }

  return {
    items: filterWarranties(allItems, searchQuery, categoryFilter, statusFilter, sort),
    allItems,
    stats: computeStats(allItems),
  };
}
