import Dexie, { type EntityTable } from 'dexie';
import type { WarrantyItem } from '../types/warranty';

class KeeplyDatabase extends Dexie {
  warranties!: EntityTable<WarrantyItem, 'id'>;

  constructor() {
    super('KeeplyDB');

    this.version(1).stores({
      warranties: 'id, productName, store, category, expiryDate, createdAt',
    });
  }
}

export const db = new KeeplyDatabase();
