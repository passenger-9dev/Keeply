/**
 * Ações com que a app pode ser aberta: atalhos do ícone no Android,
 * "Partilhar com o Keeply" e toque numa notificação.
 */

const SHARE_CACHE = 'keeply-share-inbox';
const SHARE_KEY = '/__keeply_partilha_pendente';

export type LaunchAction =
  | { kind: 'nova' }
  | { kind: 'separador'; tab: 'cofre' | 'estatisticas' | 'calendario' | 'mais' }
  | { kind: 'garantia'; id: string }
  | { kind: 'partilha' }
  | { kind: 'nenhuma' };

const TABS = ['cofre', 'estatisticas', 'calendario', 'mais'] as const;

export function parseLaunchAction(search: string): LaunchAction {
  const params = new URLSearchParams(search);
  if (params.get('partilha') === '1') return { kind: 'partilha' };
  if (params.get('acao') === 'nova') return { kind: 'nova' };
  const id = params.get('garantia');
  if (id) return { kind: 'garantia', id };
  const tab = params.get('separador');
  if (tab && (TABS as readonly string[]).includes(tab)) {
    return { kind: 'separador', tab: tab as (typeof TABS)[number] };
  }
  return { kind: 'nenhuma' };
}

/** Limpa os parâmetros do endereço para um recarregamento não repetir a ação. */
export function clearLaunchParams(): void {
  if (window.location.search) {
    window.history.replaceState(null, '', window.location.pathname);
  }
}

/** Lê (e apaga) o ficheiro recebido pela partilha do Android. */
export async function takeSharedFile(): Promise<File | null> {
  if (!('caches' in window)) return null;
  const cache = await caches.open(SHARE_CACHE);
  const response = await cache.match(SHARE_KEY);
  if (!response) return null;
  await cache.delete(SHARE_KEY);
  const blob = await response.blob();
  const name = decodeURIComponent(response.headers.get('X-File-Name') ?? 'fatura');
  return new File([blob], name, { type: blob.type || response.headers.get('Content-Type') || '' });
}
