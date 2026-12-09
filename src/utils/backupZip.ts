import JSZip from 'jszip';
import { db } from '../db/database';
import { upsertWarranties } from '../db/warrantyService';
import type { WarrantyItem } from '../types/warranty';

interface SerializedWarranty extends Omit<WarrantyItem, 'imageBlob'> {
  hasImage: boolean;
}

interface EncryptedEnvelope {
  encrypted: true;
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

const PBKDF2_ITERATIONS = 100000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptPayload(
  data: Uint8Array,
  password: string
): Promise<EncryptedEnvelope> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    data as BufferSource
  );

  return {
    encrypted: true,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2',
    iterations: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
  };
}

async function decryptPayload(
  envelope: EncryptedEnvelope,
  password: string
): Promise<Uint8Array> {
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  const key = await deriveKey(password, salt);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    ciphertext as BufferSource
  );

  return new Uint8Array(decryptedBuffer);
}

export async function exportVaultZip(password?: string): Promise<Blob> {
  const items = await db.warranties.toArray();
  const innerZip = new JSZip();

  const serialized: SerializedWarranty[] = [];
  for (const item of items) {
    const { imageBlob, ...rest } = item;
    if (imageBlob) {
      // ArrayBuffer em vez de Blob: funciona em qualquer ambiente (inclui testes).
      innerZip.file(`images/${item.id}.webp`, await imageBlob.arrayBuffer());
    }
    serialized.push({
      ...rest,
      hasImage: Boolean(imageBlob),
    });
  }

  innerZip.file(
    'data.json',
    JSON.stringify(
      {
        app: 'Keeply',
        version: 1,
        exportedAt: new Date().toISOString(),
        warranties: serialized,
      },
      null,
      2
    )
  );

  const cleanPassword = password?.trim();
  if (!cleanPassword) {
    return innerZip.generateAsync({ type: 'blob' });
  }

  const rawZipBytes = await innerZip.generateAsync({ type: 'uint8array' });
  const envelope = await encryptPayload(rawZipBytes, cleanPassword);

  const outerZip = new JSZip();
  outerZip.file('vault.enc.json', JSON.stringify(envelope, null, 2));
  return outerZip.generateAsync({ type: 'blob' });
}

export async function isBackupEncrypted(file: Blob): Promise<boolean> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  return Boolean(zip.file('vault.enc.json'));
}

export async function importVaultZip(
  file: Blob,
  password?: string
): Promise<number> {
  let workingZip = await JSZip.loadAsync(await file.arrayBuffer());

  const encFile = workingZip.file('vault.enc.json');
  if (encFile) {
    if (!password?.trim()) {
      throw new Error('Este backup está encriptado. Introduz a palavra-passe.');
    }
    const envelope: EncryptedEnvelope = JSON.parse(await encFile.async('string'));
    try {
      const decryptedBytes = await decryptPayload(envelope, password.trim());
      workingZip = await JSZip.loadAsync(decryptedBytes);
    } catch {
      throw new Error('Palavra-passe incorreta ou ficheiro corrompido.');
    }
  }

  const dataFile = workingZip.file('data.json');
  if (!dataFile) {
    throw new Error('Ficheiro de backup inválido (data.json em falta).');
  }

  const parsed = JSON.parse(await dataFile.async('string')) as {
    warranties?: SerializedWarranty[];
  };

  if (!Array.isArray(parsed.warranties)) {
    throw new Error('Estrutura de dados inválida no backup.');
  }

  const restored: WarrantyItem[] = [];
  for (const entry of parsed.warranties) {
    const { hasImage, ...item } = entry;
    let imageBlob: Blob | undefined;
    if (hasImage) {
      const imgFile = workingZip.file(`images/${item.id}.webp`);
      if (imgFile) {
        const buffer = await imgFile.async('arraybuffer');
        imageBlob = new Blob([buffer], { type: 'image/webp' });
      }
    }
    restored.push({
      ...item,
      imageBlob,
    });
  }

  return upsertWarranties(restored);
}
