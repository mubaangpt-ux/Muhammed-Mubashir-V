import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CreativeImageItem } from "./data";

export function MediaDialog({ label, children, onClose, onStep }: {
  label: string;
  children: ReactNode;
  onClose: () => void;
  onStep?: (direction: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="work-dialog"
      aria-label={label}
      data-lenis-prevent=""
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (!onStep || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        event.preventDefault();
        onStep(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="work-dialog-inner">
        <button type="button" className="work-dialog-close" onClick={() => ref.current?.close()} aria-label="Close preview">×</button>
        {children}
      </div>
    </dialog>
  );
}

export default function Lightbox({ images, initialIndex, onClose }: {
  images: CreativeImageItem[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const touchStart = useRef<number | null>(null);
  const image = images[index];
  const canStep = images.length > 1;
  const step = (direction: number) => setIndex((current) => (current + direction + images.length) % images.length);

  return (
    <MediaDialog label="Artwork preview" onClose={onClose} onStep={canStep ? step : undefined}>
      <img
        key={image.src}
        src={image.src}
        alt={image.alt}
        className="work-dialog-art"
        onPointerDown={(event) => {
          if (canStep && event.pointerType === "touch") touchStart.current = event.clientX;
        }}
        onPointerCancel={() => { touchStart.current = null; }}
        onPointerUp={(event) => {
          if (touchStart.current === null) return;
          const movement = event.clientX - touchStart.current;
          touchStart.current = null;
          if (Math.abs(movement) > 40) step(movement < 0 ? 1 : -1);
        }}
      />
      <div className="work-dialog-tools">
        {canStep && <button type="button" onClick={() => step(-1)} aria-label="Previous image">←</button>}
        <span aria-live="polite">{image.alt}{canStep && ` · ${index + 1} / ${images.length}`}</span>
        {canStep && <button type="button" onClick={() => step(1)} aria-label="Next image">→</button>}
      </div>
      <a href={image.src} download>Download original</a>
    </MediaDialog>
  );
}
