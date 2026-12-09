import { useEffect, useState } from 'react';
import { CalendarPlus, Pencil, Share2, Trash2, Undo2, ZoomIn } from 'lucide-react';
import type { WarrantyItem } from '../types/warranty';
import { formatDatePT, getDaysRemaining, getReturnDeadline } from '../db/warrantyService';
import { haptic, shareWarranty } from '../utils/share';
import { downloadWarrantyIcs } from '../utils/icsGenerator';
import { formatEUR } from '../utils/format';
import { StatusBadge } from './StatusBadge';
import { CloseButton, Dialog } from './Dialog';
import { ImageLightbox } from './ImageLightbox';
import { useToast } from './Toast';

interface WarrantyDetailProps {
  item: WarrantyItem;
  onEdit: (item: WarrantyItem) => void;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}

export function WarrantyDetail({ item, onEdit, onDelete, onClose }: WarrantyDetailProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!item.imageBlob) {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(item.imageBlob);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item.imageBlob]);

  const returnDeadline = getReturnDeadline(item);
  const returnDaysLeft = returnDeadline ? getDaysRemaining(returnDeadline) : undefined;

  async function handleShare() {
    const result = await shareWarranty(item);
    if (result === 'copied') toast('Resumo copiado — cola-o onde quiseres.');
  }

  async function handleDelete() {
    if (window.confirm(`Apagar a garantia de "${item.productName}"?`)) {
      await onDelete(item.id);
      haptic([10, 40, 10]);
      toast('Garantia apagada.');
      onClose();
    }
  }

  return (
    <>
      <Dialog
        title={item.productName}
        titleId="detail-title"
        onClose={onClose}
        header={
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-1.5">
                <StatusBadge expiryDate={item.expiryDate} />
              </div>
              <h2 id="detail-title" className="text-xl font-bold text-matte">
                {item.productName}
              </h2>
              <p className="text-sm text-slate-400">
                {item.store} · {item.category}
              </p>
            </div>
            <CloseButton onClick={onClose} />
          </div>
        }
      >
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <div>
            <p className="text-xs text-slate-400">Data de compra</p>
            <p className="font-medium text-matte">{formatDatePT(item.purchaseDate)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Fim da garantia</p>
            <p className="font-medium text-matte">{formatDatePT(item.expiryDate)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Duração</p>
            <p className="font-medium text-matte">{item.warrantyMonths} meses</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Valor</p>
            <p className="font-medium text-matte">
              {typeof item.price === 'number' ? formatEUR(item.price) : '—'}
            </p>
          </div>
        </div>

        {returnDeadline && returnDaysLeft !== undefined && (
          <div
            className={`mt-4 flex items-center gap-3 rounded-2xl border p-3.5 text-sm ${
              returnDaysLeft < 0
                ? 'border-white/10 text-slate-400'
                : returnDaysLeft <= 3
                  ? 'border-coral/40 bg-coral/10 text-coral'
                  : 'border-cobalt/30 bg-cobalt/10 text-blue-200'
            }`}
          >
            <Undo2 className="h-4 w-4 shrink-0" />
            <span>
              {returnDaysLeft < 0
                ? `Prazo de devolução terminou a ${formatDatePT(returnDeadline)}`
                : returnDaysLeft === 0
                  ? 'Hoje é o último dia para devolver'
                  : `Podes devolver até ${formatDatePT(returnDeadline)} (faltam ${returnDaysLeft} dias)`}
            </span>
          </div>
        )}

        {item.notes && (
          <div className="mt-4 rounded-2xl border border-white/10 p-3.5 text-sm text-slate-200">
            <p className="mb-1 text-xs font-medium text-slate-400">Notas</p>
            <p className="whitespace-pre-wrap">{item.notes}</p>
          </div>
        )}

        {imageUrl && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-medium text-slate-400">Fatura guardada</p>
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Ampliar fatura"
              className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5"
            >
              <img
                src={imageUrl}
                alt={`Fatura de ${item.productName}`}
                className="max-h-72 w-full object-contain"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-matte opacity-90 group-hover:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" />
                Ampliar
              </span>
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => {
              downloadWarrantyIcs(item);
              toast('Lembrete de calendário descarregado.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-dark"
          >
            <CalendarPlus className="h-4 w-4" />
            Lembrete (.ics)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Partilhar garantia"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Partilhar</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              <Pencil className="h-4 w-4" />
              Editar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-coral/40 px-3.5 py-2 text-sm font-medium text-coral hover:bg-coral/10"
            >
              <Trash2 className="h-4 w-4" />
              Apagar
            </button>
          </div>
        </div>
      </Dialog>

      {zoomOpen && imageUrl && (
        <ImageLightbox
          src={imageUrl}
          alt={`Fatura de ${item.productName}`}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </>
  );
}
