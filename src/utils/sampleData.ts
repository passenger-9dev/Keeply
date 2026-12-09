import { addWarranty } from '../db/warrantyService';
import type { NewWarrantyInput } from '../types/warranty';

function monthsAgo(months: number, day = 12): string {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - months, day));
  return d.toISOString().split('T')[0];
}

/** Garantias fictícias para experimentar estatísticas e calendário. */
export async function loadSampleWarranties(): Promise<number> {
  const samples: NewWarrantyInput[] = [
    {
      productName: 'Portátil 14" Ultraleve',
      store: 'Loja de Informática',
      category: 'Eletrónica',
      purchaseDate: monthsAgo(1, 4),
      warrantyMonths: 36,
      price: 899.0,
      notes: 'N.º série de exemplo: ABC123',
    },
    {
      productName: 'Máquina de Lavar Roupa 8kg',
      store: 'Eletrodomésticos Centro',
      category: 'Eletrodomésticos',
      purchaseDate: monthsAgo(35, 20),
      warrantyMonths: 36,
      price: 429.9,
    },
    {
      productName: 'Auscultadores sem fios',
      store: 'Loja de Eletrónica',
      category: 'Eletrónica',
      purchaseDate: monthsAgo(0, 2),
      warrantyMonths: 24,
      price: 149.99,
    },
    {
      productName: 'Corta-relva elétrico',
      store: 'Bricolage & Jardim',
      category: 'Casa & Jardim',
      purchaseDate: monthsAgo(5, 15),
      warrantyMonths: 24,
      price: 189.0,
    },
    {
      productName: 'Pneus de verão (x4)',
      store: 'Oficina Auto',
      category: 'Automóvel',
      purchaseDate: monthsAgo(9, 8),
      warrantyMonths: 24,
      price: 360.0,
    },
    {
      productName: 'Micro-ondas Grill',
      store: 'Eletrodomésticos Centro',
      category: 'Eletrodomésticos',
      purchaseDate: monthsAgo(26, 3),
      warrantyMonths: 24,
      price: 119.0,
    },
    {
      productName: 'Cadeira de escritório',
      store: 'Casa & Escritório',
      category: 'Outro',
      purchaseDate: monthsAgo(3, 22),
      warrantyMonths: 24,
      price: 210.5,
    },
  ];

  for (const sample of samples) {
    await addWarranty(sample);
  }
  return samples.length;
}

/** Um único registo de demonstração, para o utilizador editar e experimentar. */
export async function loadSingleSampleWarranty(): Promise<string> {
  return addWarranty({
    productName: 'Monitor 27" 4K (exemplo)',
    store: 'Loja de exemplo',
    category: 'Eletrónica',
    purchaseDate: monthsAgo(2, 10),
    warrantyMonths: 36,
    price: 279.9,
    notes: 'Registo de demonstração — edita ou apaga quando quiseres.',
  });
}
