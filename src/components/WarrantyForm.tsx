import { useState, useEffect, useRef, type ChangeEvent, type FormEvent } from 'react';
import { Camera, FileUp, Loader2, Sparkles, WifiOff } from 'lucide-react';
import {
  WARRANTY_CATEGORIES,
  type NewWarrantyInput,
  type WarrantyCategory,
  type WarrantyItem,
} from '../types/warranty';
import { compressImageToWebP } from '../utils/imageCompressor';
import { isOcrBlockedOffline, runReceiptOcr } from '../utils/ocrWorker';
import { isPdfFile, renderPdfFirstPage } from '../utils/pdfRenderer';
import { todayISO } from '../utils/format';
import { Dialog } from './Dialog';

interface WarrantyFormProps {
  initialItem?: WarrantyItem | null;
  onSave: (data: NewWarrantyInput) => Promise<void>;
  onCancel: () => void;
  /** Ficheiro recebido por "Partilhar com o Keeply" (Android). */
  initialFile?: File | null;
}

const labelClass = 'mb-1 block text-xs font-medium text-slate-300';

export function WarrantyForm({ initialItem, onSave, onCancel, initialFile }: WarrantyFormProps) {
  const [productName, setProductName] = useState(initialItem?.productName ?? '');
  const [store, setStore] = useState(initialItem?.store ?? '');
  const [category, setCategory] = useState<WarrantyCategory>(
    initialItem?.category ?? 'Eletrónica'
  );
  const [purchaseDate, setPurchaseDate] = useState(initialItem?.purchaseDate ?? todayISO());
  const [warrantyMonths, setWarrantyMonths] = useState(initialItem?.warrantyMonths ?? 36);
  const [price, setPrice] = useState(
    initialItem?.price !== undefined ? String(initialItem.price) : ''
  );
  const [returnDays, setReturnDays] = useState(
    initialItem?.returnDays ? String(initialItem.returnDays) : ''
  );
  const [notes, setNotes] = useState(initialItem?.notes ?? '');
  const [imageBlob, setImageBlob] = useState<Blob | undefined>(initialItem?.imageBlob);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrFeedback, setOcrFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [ocrOffline, setOcrOffline] = useState(isOcrBlockedOffline);

  useEffect(() => {
    const update = () => setOcrOffline(isOcrBlockedOffline());
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  useEffect(() => {
    if (!imageBlob) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageBlob]);

  const initialFileHandled = useRef(false);
  useEffect(() => {
    if (initialFile && !initialFileHandled.current) {
      initialFileHandled.current = true;
      void processFile(initialFile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processFile(file);
  }

  async function processFile(file: File) {
    setOcrFeedback(null);
    setOcrProgress(0);

    let compressed: Blob;
    try {
      if (isPdfFile(file)) {
        setBusyStep('A abrir o PDF localmente...');
        const pageImage = await renderPdfFirstPage(file);
        compressed = await compressImageToWebP(pageImage);
      } else {
        setBusyStep('A comprimir imagem...');
        compressed = await compressImageToWebP(file);
      }
      setImageBlob(compressed);
    } catch {
      setBusyStep(null);
      setOcrFeedback(
        isPdfFile(file)
          ? 'Não foi possível abrir este PDF. Experimenta tirar uma foto da fatura.'
          : 'Não foi possível abrir esta imagem.'
      );
      return;
    }

    if (isOcrBlockedOffline()) {
      setBusyStep(null);
      setOcrOffline(true);
      setOcrFeedback(
        'Fatura guardada. A leitura automática precisa de internet uma única vez para descarregar os dados de idioma — preenche os campos manualmente por agora.'
      );
      return;
    }

    try {
      setBusyStep('A ler fatura localmente...');
      const extracted = await runReceiptOcr(compressed, (p) => setOcrProgress(p));

      const filled: string[] = [];
      if (extracted.productSuggestion && !productName.trim()) {
        setProductName(extracted.productSuggestion);
        filled.push('artigo');
      }
      if (extracted.store && !store.trim()) {
        setStore(extracted.store);
        filled.push('loja');
      }
      if (extracted.purchaseDate) {
        setPurchaseDate(extracted.purchaseDate);
        filled.push('data');
      }
      if (extracted.price !== undefined && !price.trim()) {
        setPrice(String(extracted.price));
        filled.push('valor');
      }
      if (!notes.trim()) {
        const noteParts: string[] = [];
        if (extracted.invoiceNumber) noteParts.push(`Fatura n.º ${extracted.invoiceNumber}`);
        if (extracted.merchantNif) noteParts.push(`NIF comerciante: ${extracted.merchantNif}`);
        if (noteParts.length > 0) {
          setNotes(noteParts.join('\n'));
          filled.push(extracted.merchantNif ? 'NIF' : 'n.º fatura');
        }
      }

      setOcrFeedback(
        filled.length > 0
          ? `Leitura concluída: ${filled.join(', ')}. Revê antes de gravar.`
          : 'Fatura guardada. Não foi possível extrair campos automaticamente — preenche manualmente.'
      );
    } catch {
      setOcrOffline(isOcrBlockedOffline());
      setOcrFeedback(
        'Não foi possível ler a fatura automaticamente, mas podes preencher os campos manualmente.'
      );
    } finally {
      setBusyStep(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!productName.trim() || !store.trim()) return;

    setSaving(true);
    try {
      const parsedPrice = price.trim() ? parseFloat(price.replace(',', '.')) : undefined;
      await onSave({
        productName: productName.trim(),
        store: store.trim(),
        category,
        purchaseDate,
        warrantyMonths: Number(warrantyMonths) || 36,
        price: parsedPrice !== undefined && Number.isFinite(parsedPrice) ? parsedPrice : undefined,
        returnDays: Number(returnDays) > 0 ? Math.round(Number(returnDays)) : undefined,
        notes: notes.trim() || undefined,
        imageBlob,
      });
    } finally {
      setSaving(false);
    }
  }

  const busy = busyStep !== null;

  return (
    <Dialog
      title={initialItem ? 'Editar garantia' : 'Nova garantia'}
      titleId="form-title"
      onClose={onCancel}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Captura de fatura + OCR */}
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-4">
          <div className="flex flex-col items-center gap-2 text-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Pré-visualização da fatura"
                className="max-h-40 rounded-lg object-contain shadow-lg shadow-black/40"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cobalt/15 text-cobalt">
                <Camera className="h-6 w-6" />
              </div>
            )}
            <p className="text-xs text-slate-400">
              Compressão WebP, PDF e leitura (OCR) 100% locais no dispositivo
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <label
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cobalt px-3 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-dark ${
                busy ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              <Camera className="h-4 w-4" />
              Tirar foto
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                disabled={busy}
                className="sr-only"
              />
            </label>
            <label
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 ${
                busy ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              <FileUp className="h-4 w-4" />
              Imagem ou PDF
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                onChange={handleFileChange}
                disabled={busy}
                className="sr-only"
              />
            </label>
          </div>

          {ocrOffline && (
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-coral/10 p-2.5 text-xs text-coral">
              <WifiOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Estás offline e a leitura automática ainda não foi usada neste dispositivo. Liga-te
                à internet uma vez para descarregar os dados de idioma; depois funciona sem rede.
              </span>
            </p>
          )}

          {busy && (
            <div className="mt-3 space-y-1.5" aria-live="polite">
              <div className="flex items-center justify-between text-xs font-medium text-cobalt">
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {busyStep}
                </span>
                {busyStep?.startsWith('A ler') && <span>{ocrProgress}%</span>}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-cobalt transition-all"
                  style={{ width: `${busyStep?.startsWith('A ler') ? ocrProgress : 15}%` }}
                />
              </div>
            </div>
          )}

          {ocrFeedback && (
            <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-cobalt/10 p-2.5 text-xs text-blue-200">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{ocrFeedback}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="f-product" className={labelClass}>
              Produto *
            </label>
            <input
              id="f-product"
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder='Ex.: Monitor 27" 4K'
              className="field"
            />
          </div>

          <div>
            <label htmlFor="f-store" className={labelClass}>
              Loja *
            </label>
            <input
              id="f-store"
              type="text"
              required
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder="Ex.: loja de eletrónica"
              className="field"
            />
          </div>

          <div>
            <label htmlFor="f-category" className={labelClass}>
              Categoria
            </label>
            <select
              id="f-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as WarrantyCategory)}
              className="field"
            >
              {WARRANTY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-date" className={labelClass}>
              Data de compra *
            </label>
            <input
              id="f-date"
              type="date"
              required
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="f-months" className={labelClass}>
              Garantia (meses)
            </label>
            <div className="flex gap-1.5">
              <input
                id="f-months"
                type="number"
                min={1}
                max={240}
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(Number(e.target.value))}
                className="field"
              />
              {[24, 36].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setWarrantyMonths(m)}
                  aria-label={`${m / 12} anos`}
                  className={`rounded-lg border px-2 text-xs font-semibold ${
                    warrantyMonths === m
                      ? 'border-cobalt bg-cobalt/15 text-cobalt'
                      : 'border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {m / 12}A
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="f-price" className={labelClass}>
              Preço (€)
            </label>
            <input
              id="f-price"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="249.99"
              className="field"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="f-return" className={labelClass}>
              Prazo de devolução (dias após a compra)
            </label>
            <div className="flex gap-1.5">
              <input
                id="f-return"
                type="number"
                inputMode="numeric"
                min={0}
                max={365}
                value={returnDays}
                onChange={(e) => setReturnDays(e.target.value)}
                placeholder="Opcional — ex.: 14 em compras online"
                className="field"
              />
              {[14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setReturnDays(returnDays === String(d) ? '' : String(d))}
                  aria-label={`${d} dias para devolver`}
                  aria-pressed={returnDays === String(d)}
                  className={`shrink-0 rounded-lg border px-2.5 text-xs font-semibold ${
                    returnDays === String(d)
                      ? 'border-coral bg-coral/15 text-coral'
                      : 'border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="f-notes" className={labelClass}>
              Notas (n.º série, NIF, n.º fatura)
            </label>
            <textarea
              id="f-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opcional..."
              className="field"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || busy}
            className="rounded-xl bg-cobalt px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-cobalt/25 transition hover:bg-cobalt-dark disabled:opacity-50"
          >
            {saving ? 'A guardar...' : 'Guardar garantia'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
