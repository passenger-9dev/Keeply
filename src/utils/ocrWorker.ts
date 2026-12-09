import { createWorker } from 'tesseract.js';
import { parseReceiptText, type ParsedReceipt } from './ocrParser';

export interface OcrExtractedData extends ParsedReceipt {
  rawText: string;
}

const OCR_READY_KEY = 'keeply.ocr.langReady';

/** Ficheiros do motor OCR servidos pela própria app (ficam na cache offline). */
function localAssetUrl(path: string): string {
  return new URL(`${import.meta.env.BASE_URL}${path}`, window.location.href).href;
}

/** true depois de o OCR ter funcionado uma vez (dados de idioma já guardados). */
export function isOcrReadyOffline(): boolean {
  try {
    return localStorage.getItem(OCR_READY_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Sem rede e sem os dados de idioma do Tesseract guardados: a leitura
 * automática ainda não está disponível neste dispositivo.
 */
export function isOcrBlockedOffline(): boolean {
  return typeof navigator !== 'undefined' && !navigator.onLine && !isOcrReadyOffline();
}

/**
 * Pré-processamento local: escala de cinzentos + esticar o contraste
 * (percentis 2%–98%) para talões térmicos desbotados.
 */
export async function preprocessForOcr(source: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  const scale = bitmap.width < 1000 ? Math.min(2, 1400 / bitmap.width) : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    bitmap.close();
    return source;
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const histogram = new Uint32Array(256);
  const gray = new Uint8ClampedArray(width * height);

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const g = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    gray[p] = g;
    histogram[g]++;
  }

  const total = width * height;
  let low = 0;
  let high = 255;
  for (let acc = 0, v = 0; v < 256; v++) {
    acc += histogram[v];
    if (acc >= total * 0.02) {
      low = v;
      break;
    }
  }
  for (let acc = 0, v = 255; v >= 0; v--) {
    acc += histogram[v];
    if (acc >= total * 0.02) {
      high = v;
      break;
    }
  }
  const range = Math.max(high - low, 1);

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    // Esticar o contraste e escurecer ligeiramente os tons médios (gama 1.2).
    const normalized = Math.min(Math.max((gray[p] - low) / range, 0), 1);
    const v = Math.round(Math.pow(normalized, 1.2) * 255);
    data[i] = data[i + 1] = data[i + 2] = v;
  }
  ctx.putImageData(image, 0, 0);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  return blob ?? source;
}

export async function runReceiptOcr(
  imageSource: Blob,
  onProgress?: (progress: number) => void
): Promise<OcrExtractedData> {
  if (isOcrBlockedOffline()) {
    throw new Error('OCR_OFFLINE');
  }

  let prepared: Blob = imageSource;
  try {
    prepared = await preprocessForOcr(imageSource);
  } catch {
    // Sem Canvas/createImageBitmap: usa a imagem original.
  }

  const worker = await createWorker(['por', 'eng'], 1, {
    workerPath: localAssetUrl('tesseract/worker.min.js'),
    corePath: localAssetUrl('tesseract/core'),
    // O worker é carregado diretamente (mesma origem): funciona no navegador
    // e dentro das apps nativas (iOS não aceita importScripts a partir de blob:).
    workerBlobURL: false,
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });

  try {
    localStorage.setItem(OCR_READY_KEY, '1');
  } catch {
    // ignorar
  }

  try {
    const {
      data: { text },
    } = await worker.recognize(prepared);

    return { rawText: text, ...parseReceiptText(text) };
  } finally {
    await worker.terminate();
  }
}
