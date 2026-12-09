import { createReadStream, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const require = createRequire(import.meta.url);
const rootDir = dirname(fileURLToPath(import.meta.url));

/**
 * Serve o motor OCR (worker + núcleo WebAssembly do Tesseract) a partir da
 * própria app, em vez de um CDN, para ficar na cache offline do Service Worker.
 */
function localOcrAssets(): Plugin {
  const tesseractDist = resolve(dirname(require.resolve('tesseract.js')), '../dist');
  const coreDir = dirname(require.resolve('tesseract.js-core/package.json'));
  const files: Record<string, string> = {
    'tesseract/worker.min.js': resolve(tesseractDist, 'worker.min.js'),
    'tesseract/core/tesseract-core-lstm.wasm.js': resolve(coreDir, 'tesseract-core-lstm.wasm.js'),
    'tesseract/core/tesseract-core-simd-lstm.wasm.js': resolve(
      coreDir,
      'tesseract-core-simd-lstm.wasm.js'
    ),
  };

  return {
    name: 'keeply-local-ocr-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0].replace(/^\//, '') ?? '';
        const file = files[path];
        if (!file) return next();
        res.setHeader('Content-Type', 'text/javascript');
        createReadStream(file).pipe(res);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(source) });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const rawBase = process.env.VITE_BASE ?? '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const escapedBase = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  return {
    base,
    build: {
      rollupOptions: {
        input: {
          app: resolve(rootDir, 'index.html'),
          landing: resolve(rootDir, 'landing/index.html'),
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      localOcrAssets(),
      VitePWA({
        // Nas apps nativas (Capacitor) os ficheiros já vêm dentro da app:
        // sem service worker, para uma atualização da app nunca servir código antigo.
        disable: mode === 'mobile',
        registerType: 'autoUpdate',
        includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'keeply-icon.png', 'share-target-sw.js'],
        manifest: {
          name: 'Keeply — Cofre Local de Garantias',
          short_name: 'Keeply',
          description: 'Cofre local offline-first para faturas e garantias com OCR privado.',
          theme_color: '#0B1120',
          background_color: '#0B1120',
          display: 'standalone',
          lang: 'pt-PT',
          start_url: base,
          scope: base,
          id: base,
          orientation: 'portrait',
          categories: ['finance', 'productivity', 'utilities'],
          // Atalhos ao manter o dedo no ícone (Android).
          shortcuts: [
            {
              name: 'Nova garantia',
              short_name: 'Nova',
              description: 'Fotografar ou importar uma fatura',
              url: `${base}?acao=nova`,
              icons: [{ src: `${base}icons/icon-192.png`, sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Calendário de garantias',
              short_name: 'Calendário',
              url: `${base}?separador=calendario`,
              icons: [{ src: `${base}icons/icon-192.png`, sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Estatísticas',
              short_name: 'Estatísticas',
              url: `${base}?separador=estatisticas`,
              icons: [{ src: `${base}icons/icon-192.png`, sizes: '192x192', type: 'image/png' }],
            },
          ],
          // "Partilhar com o Keeply" a partir da galeria ou do gestor de ficheiros (Android).
          share_target: {
            action: `${base}partilhar`,
            method: 'POST',
            enctype: 'multipart/form-data',
            params: {
              title: 'title',
              text: 'text',
              files: [{ name: 'fatura', accept: ['image/*', 'application/pdf', '.pdf'] }],
            },
          },
          icons: [
            {
              src: `${base}icons/icon-192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any maskable',
            },
            {
              src: `${base}icons/icon-512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          // Partilha do Android e cliques nas notificações (antes das rotas do Workbox).
          importScripts: ['share-target-sw.js'],
          // Tudo o que a app precisa para funcionar em modo avião após a primeira abertura:
          // código, estilos, ícones, worker do PDF.js e motor OCR do Tesseract (WebAssembly).
          globPatterns: ['**/*.{js,mjs,css,html,ico,png,jpg,svg,wasm,webmanifest}'],
          // O ícone de 1024px (4 MB) só serve para lojas/instaladores; não entra na cache offline.
          globIgnores: ['**/icons/icon-1024.png'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          navigateFallbackDenylist: [new RegExp(`^${escapedBase}landing`)],
          runtimeCaching: [
            {
              // Dados de idioma do OCR (por + eng), descarregados uma vez na primeira leitura.
              urlPattern: /^https:\/\/(cdn\.jsdelivr\.net|tessdata\.projectnaptha\.com)\/.*$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'tesseract-assets-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ],
  };
});
