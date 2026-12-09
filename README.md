<p align="center">
  <img src="public/keeply-icon.png" width="128" alt="Keeply icon">
</p>

<h1 align="center">Keeply</h1>

<p align="center">
  A 100% offline-first local vault for your receipts and warranties — with private on-device OCR, smart expiry alerts, and AES-GCM encrypted backups. Zero cloud, zero accounts.
</p>

<p align="center">
  <a href="https://passenger-9dev.github.io/Keeply/landing/">Website</a> ·
  <a href="https://passenger-9dev.github.io/Keeply/">Launch Web App (PWA)</a> ·
  <a href="https://github.com/passenger-9dev/Keeply/releases/latest">Download Android &amp; iOS</a>
</p>

<p align="center">
  <img src="docs/screenshots/vault.png" width="720" alt="Keeply Vault view showing protected warranties">
</p>

<p align="center">
  <img src="docs/screenshots/stats.png" width="49%" alt="Keeply Statistics view with category breakdown">
  <img src="docs/screenshots/calendar.png" width="49%" alt="Keeply Calendar view with warranty deadlines">
</p>

## Features

**Vault & Capture**
- **100% local IndexedDB storage (Dexie.js)**: warranty records and compressed WebP receipt images stay exclusively on your device
- **Camera, gallery, or PDF import**: PDFs are rendered locally with `pdfjs-dist` (bundled worker) and processed just like photos
- **Private on-device OCR (`Tesseract.js`)**: thermal-receipt pre-processing (grayscale + contrast stretch) extracts store name, date, total in EUR, merchant tax ID, invoice number, and main product — no images are ever uploaded
- **Return windows & warranty countdowns**: track 24-month, 36-month, or custom warranties plus store return deadlines (e.g. 14 or 30 days)

**Analytics & Calendar**
- **Statistics**: spending by category (donut chart), purchases by month (bar chart), totals, averages, and warranty health across monthly or annual views
- **Monthly budget**: optional on-device spending limit with a live progress bar
- **Calendar view**: monthly grid highlighting warranty expiry dates and purchases, with one-click `.ics` reminders

**Backups, Export & Accessibility**
- **Encrypted `.zip` backups (AES-GCM)**: export and restore your entire vault with an optional passphrase and automatic deduplication
- **CSV reports**: export directly for Excel or Numbers
- **Calendar alerts (`.ics`)**: RFC 5545 compliant reminders 30 days before expiry
- **Accessible by design**: focus-trapped modals, `Escape` to close, ARIA labels, toasts, and receipt zoom lightbox

**Mobile & Native Apps (Android & iOS · Capacitor 8)**
- **Scheduled system notifications**: native reminders at 10:00 AM (30, 7, 1, and 0 days before warranty end; 3, 1, and 0 days before return deadline) — delivered even when the app is closed
- **Native share sheet & Share Target**: share receipts straight from your gallery/files into Keeply on Android, and share warranties or backups via WhatsApp, AirDrop, Drive, or Files
- **Haptic feedback & quick shortcuts**: home-screen icon shortcuts for New Warranty, Calendar, and Statistics

<p align="center">
  <img src="docs/screenshots/landing.png" width="720" alt="Keeply product website">
</p>

## Download & Install

### Web App (PWA — works on any device)

Open [Keeply in your browser](https://passenger-9dev.github.io/Keeply/) and install it to your home screen:
- **Android (Chrome):** `⋮` → **Install app**
- **iPhone (Safari):** **Share** → **Add to Home Screen**

### Android (`.apk`)

Download `Keeply-<version>-android.apk` from the [latest release](https://github.com/passenger-9dev/Keeply/releases/latest) and open it on your Android device (allow *Install unknown apps* when prompted).

### iOS (`.ipa`)

Download `Keeply-<version>-ios-unsigned.ipa` from the [latest release](https://github.com/passenger-9dev/Keeply/releases/latest) and sideload it with **AltStore**, **SideStore**, or **Sideloadly** — or build and sign directly on your Mac with Xcode (see below).

## Build from source

### Web / PWA

```bash
npm install
npm run dev        # app at http://localhost:5173/ and landing at /landing/
```

Production build, tests, and preview:

```bash
npm test           # unit tests (Vitest)
npm run build      # tsc -b && vite build (outputs dist/ with Service Worker)
npm run preview
```

### Native iOS (macOS + Xcode)

```bash
npm install
npm run build:mobile
open ios/App/App.xcodeproj
```

1. In **Signing & Capabilities**, select your Apple team (a free Apple ID works for your own iPhone).
2. Connect your iPhone via cable, pick it as the run destination, and press **▶**.
3. On first launch on iPhone: **Settings → General → VPN & Device Management** → trust your developer profile.

### Native Android (Android Studio or Gradle)

```bash
npm install
npm run build:mobile
```

- Open the `android/` folder in **Android Studio** and run on a device or build via **Build → Build APK(s)**, or run `./gradlew assembleDebug` inside `android/`.

App bundle identifier: `app.keeply.cofre` (editable in [capacitor.config.ts](capacitor.config.ts)).

## Offline mode & Privacy

Keeply has **no backend, no cloud database, and no user accounts**. All receipts, images, and OCR processing stay on your device.

To verify full offline mode locally:
1. Run `npm run build && npm run preview` and open the app.
2. Scan one receipt so Tesseract downloads and caches the `por` + `eng` language models locally.
3. Switch to **Offline** in DevTools (or airplane mode) and reload — the vault, PDF viewer, and OCR all continue working without network access.

## Releases

Pushing a version tag (e.g. `v1.3.0`) triggers [`.github/workflows/release.yml`](.github/workflows/release.yml), which automatically builds and attaches `Keeply-<tag>-android.apk`, `Keeply-<tag>-ios-unsigned.ipa`, and `SHA256SUMS.txt` to the GitHub Release.

## Disclaimer

- **Local-only storage & backups:** Keeply stores all warranty records and receipt images exclusively on your device (browser IndexedDB / local app storage). Clearing browser site data, uninstalling the app, or losing your device will permanently delete your records unless you maintain your own exported encrypted backups.
- **OCR accuracy & proof of purchase:** On-device OCR extraction is best-effort and may misread dates, amounts, merchant names, or invoice numbers. Always verify extracted fields against the original receipt. Keeply is a personal organization tool and does not guarantee retailer or legal acceptance of digital copies — retain original paper or official electronic invoices whenever required by law or by a retailer's warranty terms.
- **Notifications & deadlines:** Reminder delivery on web browsers, Android, and iOS depends on OS permissions, battery optimization settings, and device state. Keeply cannot guarantee that every notification will fire on time.
- **No warranty:** This software is provided *"as is"*, without warranty of any kind, express or implied. The author is not liable for data loss, missed warranty or return deadlines, or any damages arising from use of the software.
- **Unsigned mobile packages:** Prebuilt Android `.apk` (debug-signed) and unsigned iOS `.ipa` packages published in GitHub Releases are not distributed through official app stores and are installed at the user's own risk.

## Credits & License

Built by [@passenger-9dev](https://github.com/passenger-9dev).

Released under the [MIT License](LICENSE).
