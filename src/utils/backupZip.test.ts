import { beforeEach, describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { db } from '../db/database';
import { addWarranty } from '../db/warrantyService';
import { exportVaultZip, importVaultZip, isBackupEncrypted } from './backupZip';

async function seed() {
  await addWarranty({
    productName: 'Frigorífico',
    store: 'Loja A',
    category: 'Eletrodomésticos',
    purchaseDate: '2025-05-20',
    warrantyMonths: 36,
    price: 699.9,
    imageBlob: new Blob([new Uint8Array([1, 2, 3, 4, 5])], { type: 'image/webp' }),
  });
  await addWarranty({
    productName: 'Berbequim',
    store: 'Loja B',
    category: 'Casa & Jardim',
    purchaseDate: '2026-01-31',
    warrantyMonths: 1,
    notes: 'Sem imagem',
  });
}

describe('backup .zip', () => {
  beforeEach(async () => {
    await db.warranties.clear();
  });

  it('exporta e restaura sem palavra-passe (com imagens)', async () => {
    await seed();
    const original = await db.warranties.orderBy('productName').toArray();

    const blob = await exportVaultZip();
    expect(await isBackupEncrypted(blob)).toBe(false);

    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    expect(zip.file('data.json')).toBeTruthy();

    await db.warranties.clear();
    const count = await importVaultZip(blob);
    expect(count).toBe(2);

    const restored = await db.warranties.orderBy('productName').toArray();
    expect(restored.map((r) => r.id)).toEqual(original.map((o) => o.id));
    const fridge = restored.find((r) => r.productName === 'Frigorífico')!;
    expect(fridge.price).toBe(699.9);
    const bytes = new Uint8Array(await fridge.imageBlob!.arrayBuffer());
    expect(Array.from(bytes)).toEqual([1, 2, 3, 4, 5]);
    const drill = restored.find((r) => r.productName === 'Berbequim')!;
    expect(drill.expiryDate).toBe('2026-02-28');
    expect(drill.imageBlob).toBeUndefined();
  });

  it('exporta e restaura com palavra-passe AES-GCM', async () => {
    await seed();
    const blob = await exportVaultZip('segredo-forte');
    expect(await isBackupEncrypted(blob)).toBe(true);

    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    const envelope = JSON.parse(await zip.file('vault.enc.json')!.async('string'));
    expect(envelope.algorithm).toBe('AES-GCM');
    expect(envelope.iterations).toBe(100000);
    expect(JSON.stringify(envelope)).not.toContain('Frigorífico');

    await db.warranties.clear();
    await expect(importVaultZip(blob)).rejects.toThrow(/encriptado/);
    await expect(importVaultZip(blob, 'errada')).rejects.toThrow(/incorreta/);

    const count = await importVaultZip(blob, 'segredo-forte');
    expect(count).toBe(2);
    expect(await db.warranties.count()).toBe(2);
  });

  it('não duplica registos ao restaurar duas vezes', async () => {
    await seed();
    const blob = await exportVaultZip();
    await importVaultZip(blob);
    await importVaultZip(blob);
    expect(await db.warranties.count()).toBe(2);
  });
});
