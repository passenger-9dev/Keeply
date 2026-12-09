import { useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { CloseButton } from './Dialog';

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;

/** Visualizador de fatura em ecrã inteiro com zoom (botões, roda, duplo clique) e arrastar. */
export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const ref = useDialog<HTMLDivElement>(onClose);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  function setZoomClamped(next: number) {
    const z = Math.min(Math.max(next, MIN_ZOOM), MAX_ZOOM);
    setZoom(z);
    if (z === 1) setOffset({ x: 0, y: 0 });
  }

  function handleWheel(e: WheelEvent) {
    setZoomClamped(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (zoom === 1) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setOffset({
      x: drag.current.ox + (e.clientX - drag.current.x),
      y: drag.current.oy + (e.clientY - drag.current.y),
    });
  }

  return (
    <div
      ref={ref}
      data-dialog
      role="dialog"
      aria-modal="true"
      aria-label="Fatura ampliada"
      tabIndex={-1}
      className="fixed inset-0 z-[70] flex flex-col bg-black/90 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none"
    >
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="glass inline-flex items-center gap-1 rounded-xl p-1">
          <button
            type="button"
            aria-label="Diminuir zoom"
            onClick={() => setZoomClamped(zoom / 1.5)}
            className="rounded-lg p-2 text-matte hover:bg-white/10"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-xs font-semibold text-matte">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Aumentar zoom"
            onClick={() => setZoomClamped(zoom * 1.5)}
            className="rounded-lg p-2 text-matte hover:bg-white/10"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Repor zoom"
            onClick={() => setZoomClamped(1)}
            className="rounded-lg p-2 text-matte hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div
        className={`flex flex-1 touch-none items-center justify-center overflow-hidden ${
          zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
        onWheel={handleWheel}
        onDoubleClick={() => setZoomClamped(zoom > 1 ? 1 : 2.5)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="max-h-full max-w-full select-none object-contain transition-transform duration-75"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
        />
      </div>
      <p className="pb-4 text-center text-xs text-slate-400">
        Duplo clique ou roda do rato para ampliar · arrasta para mover
      </p>
    </div>
  );
}
