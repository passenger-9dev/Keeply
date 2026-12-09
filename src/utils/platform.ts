import { Capacitor } from '@capacitor/core';

/**
 * Camada fina sobre a app nativa (Android / iOS via Capacitor).
 * No navegador tudo cai para as APIs web; os plugins nativos só são
 * carregados quando a app corre dentro do telemóvel.
 */

export type Platform = 'android' | 'ios' | 'web';

export function getPlatform(): Platform {
  const p = Capacitor.getPlatform();
  return p === 'android' || p === 'ios' ? p : 'web';
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

/** iPhone/iPad no Safari (fora da app nativa). */
export function isIosBrowser(): boolean {
  if (typeof navigator === 'undefined' || isNativeApp()) return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/** Aberto como app instalada (ecrã principal), no Android ou iPhone. */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Escreve um ficheiro temporário na app nativa e devolve o seu endereço. */
async function writeNativeTemp(blob: Blob, filename: string): Promise<string> {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const data = await blobToBase64(blob);
  const res = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache });
  return res.uri;
}

/**
 * Guarda um ficheiro (CSV, calendário, backup).
 * Na app nativa abre a folha de partilha ("Guardar em Ficheiros", Drive, e-mail...);
 * no navegador descarrega-o.
 */
export async function saveFile(blob: Blob, filename: string, title = filename): Promise<void> {
  if (isNativeApp()) {
    const uri = await writeNativeTemp(blob, filename);
    const { Share } = await import('@capacitor/share');
    try {
      await Share.share({ title, files: [uri], dialogTitle: title });
    } catch (err) {
      if (!isCancel(err)) throw err;
    }
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isCancel(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /cancel/i.test(msg);
}

/** Partilha nativa de texto + ficheiro opcional. Devolve false se cancelado. */
export async function nativeShare(
  title: string,
  text: string,
  file?: { blob: Blob; name: string }
): Promise<boolean> {
  const { Share } = await import('@capacitor/share');
  const files = file ? [await writeNativeTemp(file.blob, file.name)] : undefined;
  try {
    await Share.share({ title, text, files, dialogTitle: title });
    return true;
  } catch (err) {
    if (isCancel(err)) return false;
    throw err;
  }
}

/** Vibração curta de confirmação (motor háptico no iPhone e Android). */
export function haptic(pattern: number | number[] = 12): void {
  if (isNativeApp()) {
    void import('@capacitor/haptics')
      .then(({ Haptics, ImpactStyle }) =>
        Haptics.impact({ style: Array.isArray(pattern) ? ImpactStyle.Medium : ImpactStyle.Light })
      )
      .catch(() => undefined);
    return;
  }
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // ignorar
  }
}

/** Barra de estado escura e ecrã inicial escondido assim que a app abre. */
export async function initNativeShell(): Promise<void> {
  if (!isNativeApp()) return;
  document.documentElement.classList.add('native-app', `platform-${getPlatform()}`);
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setStyle({ style: Style.Dark });
    if (getPlatform() === 'android') await StatusBar.setBackgroundColor({ color: '#0B1120' });
  } catch {
    // sem barra de estado configurável
  }
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide();
  } catch {
    // ignorar
  }
}
