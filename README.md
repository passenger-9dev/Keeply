# Keeply — Cofre Local de Garantias e Faturas

Aplicação web progressiva (PWA) **100% offline-first** para guardar faturas, extrair dados localmente com OCR (`Tesseract.js`) e gerir prazos de garantia sem contas na nuvem nem backend.

## Como executar localmente

```bash
npm install
npm run dev        # app em http://localhost:5173/ e landing em /landing/
```

Build de produção, testes e pré-visualização:

```bash
npm test           # testes unitários (Vitest)
npm run build      # tsc -b && vite build (gera dist/ com Service Worker)
npm run preview
```

## Funcionalidades

- **Separadores** (inspirados em apps de gestão de despesas): Cofre, Estatísticas, Calendário e Mais, com botão central **+** para nova garantia.
- **Estatísticas:** compras por categoria (gráfico circular), compras por mês (barras), total, média e estado atual das garantias; vista mensal ou anual.
- **Calendário:** grelha mensal com os fins de garantia e as compras de cada dia, e lembrete `.ics` direto.
- **Orçamento mensal de compras** com barra de progresso (guardado só no dispositivo).
- **IndexedDB local (Dexie.js):** dados e imagens WebP comprimidas ficam apenas no dispositivo.
- **Captura:** "Tirar foto" (câmara) ou "Imagem ou PDF" (galeria/ficheiros). PDFs são desenhados localmente com `pdfjs-dist` (worker local) e passam pelo OCR.
- **OCR local melhorado:** pré-processamento (escala de cinzentos + contraste) para talões térmicos; extrai loja, data, total em euros, **NIF do comerciante**, **n.º da fatura** e sugere o **artigo principal**. Aviso claro se estiveres offline antes de os dados de idioma estarem guardados.
- **Alertas de calendário (.ics):** lembrete 30 dias antes da expiração (linhas dobradas segundo a RFC 5545).
- **Backup `.zip` com encriptação AES-GCM opcional:** exportação e restauro sem duplicados.
- **Relatório CSV** para Excel/Numbers.
- **Acessibilidade:** janelas fecham com `Escape`, foco preso dentro da janela e devolvido ao fechar, `aria-label` nos botões de ícone.
- **Avisos (toasts)** ao guardar, editar, apagar e restaurar; zoom na fatura; "Carregar exemplo" no cofre vazio.
- **Landing page** em `/landing/` (navbar, hero, bento grid, 3 passos, prévia do painel, privacidade, FAQ). Coloca o banner 16:9 em `public/keeply-banner.jpg`; sem ele aparece um painel alternativo.

## Funções para Android (v1.2)

- **Instalar a app** (Android: Chrome → ⋮ → Instalar app; iPhone: Safari → Partilhar → Adicionar ao ecrã principal) e guia em *Mais → Usar no telemóvel*.
- **Atalhos no ícone** (manter o dedo): Nova garantia, Calendário, Estatísticas.
- **Partilhar com o Keeply:** na galeria ou nos ficheiros, Partilhar → Keeply abre o formulário com a foto/PDF e lê-a.
- **Notificações de prazos** a 30, 7 e 1 dia do fim da garantia e do prazo de devolução (ativar em *Mais*).
- **Prazo de devolução** (ex.: 14 dias em compras online), com alerta no cofre.
- **Partilhar uma garantia** (texto + foto da fatura) por WhatsApp, e-mail, Drive…; vibração curta ao guardar.

### Testar no telemóvel

A instalação, o modo offline, a partilha e as notificações exigem **https**. Publica a pasta `dist/` gerada por `npm run build` num alojamento estático gratuito (ex.: arrastar a pasta para o Netlify Drop ou Cloudflare Pages) e abre o endereço no Chrome do Android. Para uma vista rápida na mesma rede Wi-Fi, `npx vite preview --host` mostra o endereço do computador (sem instalação nem offline, por não ser https).

## Apps nativas Android e iOS (v1.3)

O Keeply também existe como app nativa (Capacitor 8), nas pastas `android/` e `ios/`. É o mesmo código, com extras do telemóvel:

- **Avisos agendados no sistema** (às 10h, a 30, 7, 1 e 0 dias do fim da garantia; a 3, 1 e 0 dias do fim da devolução) — chegam mesmo com a app fechada. Tocar num aviso abre a garantia.
- **Folha de partilha nativa** para partilhar garantias e para exportar backup, CSV e calendário (Guardar em Ficheiros, Drive, AirDrop, e-mail).
- **Vibração háptica**, barra de estado escura, ícone e ecrã inicial do Keeply, câmara para fotografar faturas.
- Sem service worker dentro das apps (os ficheiros já vêm na app); a leitura automática precisa de internet só na primeira vez.

Atualizar as apps depois de mudar o código: `npm run build:mobile` (compila a versão móvel e copia-a para `android/` e `ios/`).

### iPhone (precisa de um Mac com Xcode)

1. `npm install` e `npm run build:mobile`.
2. Abre `ios/App/App.xcodeproj` no Xcode.
3. Em *Signing & Capabilities* escolhe a tua equipa (uma conta Apple gratuita chega para o teu próprio iPhone).
4. Liga o iPhone por cabo, escolhe-o no topo e carrega em ▶. Na primeira vez, no iPhone: *Definições → Geral → VPN e gestão de dispositivos* → confiar no programador.

### Android (precisa do Android Studio)

1. `npm install` e `npm run build:mobile`.
2. No Android Studio: *Open* → pasta `android`.
3. Ativa a *Depuração USB* no telemóvel (Definições → Sobre o telemóvel → tocar 7 vezes em *Número de compilação* → Opções de programador), liga por cabo e carrega em ▶.
4. Para um ficheiro instalável: *Build → Build App Bundle(s) / APK(s) → Build APK(s)* e envia o `app-debug.apk` para o telemóvel.

Identificador das apps: `app.keeply.cofre` (muda-o em `capacitor.config.ts` antes de publicar nas lojas).

## Testar em modo offline

1. `npm run build && npm run preview` e abre a app no navegador.
2. Abre uma vez o formulário e lê uma fatura com OCR (descarrega os dados de idioma `por` + `eng`, que ficam guardados).
3. Nas DevTools → *Application* → *Service Workers*, confirma que o SW está ativo; depois ativa *Offline* (ou modo avião).
4. Recarrega: a app abre, as garantias aparecem, PDFs abrem e o OCR funciona sem rede.

O Service Worker faz *precache* do código, estilos, ícones, worker do PDF.js e do motor OCR do Tesseract (WebAssembly, servido pela própria app). Os dados de idioma do OCR são descarregados na primeira leitura e guardados localmente.
