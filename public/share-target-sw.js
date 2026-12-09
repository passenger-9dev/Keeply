/* Keeply — extras do Service Worker (carregado antes das rotas do Workbox).
 *
 * 1) "Partilhar com o Keeply" no Android: a galeria ou o gestor de ficheiros
 *    envia a foto/PDF por POST para /partilhar; guardamos o ficheiro numa cache
 *    local e abrimos a app em /?partilha=1, que o lê e abre o formulário.
 * 2) Tocar numa notificação abre (ou foca) a app na garantia certa.
 */

const SHARE_CACHE = 'keeply-share-inbox';
const SHARE_KEY = '/__keeply_partilha_pendente';

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const sharePath = new URL('./partilhar', self.registration.scope).pathname;
  if (event.request.method !== 'POST' || url.pathname !== sharePath) return;

  event.respondWith(
    (async () => {
      try {
        const formData = await event.request.formData();
        const file = formData.getAll('fatura').find((f) => f && typeof f !== 'string');
        if (file) {
          const cache = await caches.open(SHARE_CACHE);
          await cache.put(
            SHARE_KEY,
            new Response(file, {
              headers: {
                'Content-Type': file.type || 'application/octet-stream',
                'X-File-Name': encodeURIComponent(file.name || 'fatura'),
              },
            })
          );
        }
      } catch (err) {
        // Sem ficheiro válido: abre a app na mesma.
      }
      return Response.redirect(new URL('./?partilha=1', self.registration.scope).href, 303);
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of windows) {
        if ('focus' in client) {
          await client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })()
  );
});
