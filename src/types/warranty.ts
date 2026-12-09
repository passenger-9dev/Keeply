export type WarrantyCategory =
  | 'Eletrónica'
  | 'Eletrodomésticos'
  | 'Casa & Jardim'
  | 'Automóvel'
  | 'Outro';

export type WarrantyStatus = 'ativa' | 'a_expirar' | 'expirada';

export const WARRANTY_CATEGORIES: WarrantyCategory[] = [
  'Eletrónica',
  'Eletrodomésticos',
  'Casa & Jardim',
  'Automóvel',
  'Outro',
];

export interface WarrantyItem {
  id: string;
  productName: string;
  store: string;
  category: WarrantyCategory;
  purchaseDate: string; // YYYY-MM-DD
  warrantyMonths: number;
  expiryDate: string; // YYYY-MM-DD
  price?: number;
  /** Dias para devolver o artigo após a compra (ex.: 14 em compras online). */
  returnDays?: number;
  notes?: string;
  imageBlob?: Blob;
  createdAt: string;
  updatedAt: string;
}

export type NewWarrantyInput = Omit<
  WarrantyItem,
  'id' | 'expiryDate' | 'createdAt' | 'updatedAt'
>;
