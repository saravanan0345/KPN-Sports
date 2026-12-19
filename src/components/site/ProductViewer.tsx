import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, Rotate3d } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { MIN_SPIN_FRAMES, productImageUrl } from "@/lib/storefront";
import { BatPlaceholder } from "./icons";

const controlBtn =
  "flex size-10 items-center justify-center rounded-md glass transition-colors hover:border-primary hover:text-primary disabled:opacity-40";

/** Zoom and pan over real photos, with left/right slide navigation when 2+ photos exist. */
function PhotoSliderViewer({
  srcs,
  alt,
  active,
  onChange,
}: {
  srcs: string[];
  alt: string;
  active: number;
  onChange: (nextIndex: number) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const swipeStart = useRef<number | null>(null);
  const hasMultiple = srcs.length > 1;

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [active, srcs.length]);

  const clamp = (x: number, y: number, z: number) => {
    const el = box.current;
    if (!el) return { x, y };
    const maxX = (el.clientWidth * (z - 1)) / 2;
    const maxY = (el.clientHeight * (z - 1)) / 2;
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) };
  };
  const setZoomClamped = (z: number) => {
    const next = Math.max(1, Math.min(4, z));
    setZoom(next);
    setOffset((o) => (next === 1 ? { x: 0, y: 0 } : clamp(o.x, o.y, next)));
  };

  const stepSlide = (delta: number) => {
    if (!hasMultiple) return;
    onChange((((active + delta) % srcs.length) + srcs.length) % srcs.length);
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (zoom === 1) {
      if (hasMultiple) {
        swipeStart.current = e.clientX;
      }
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    setOffset(clamp(d.ox + e.clientX - d.x, d.oy + e.clientY - d.y, zoom));
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (swipeStart.current !== null && zoom === 1 && hasMultiple) {
      const dx = e.clientX - swipeStart.current;
      swipeStart.current = null;
      if (Math.abs(dx) > 40) {
        stepSlide(dx < 0 ? 1 : -1);
      }
    }
  };

  return (
    <div className="relative w-full">
      <div
        ref={box}
        tabIndex={hasMultiple ? 0 : undefined}
        onKeyDown={(e) => {
          if (!hasMultiple) return;
          if (e.key === "ArrowLeft") stepSlide(-1);
          if (e.key === "ArrowRight") stepSlide(1);
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          drag.current = null;
          swipeStart.current = null;
        }}
        onDoubleClick={() => setZoomClamped(zoom > 1 ? 1 : 2.5)}
        className={`aspect-[4/5] w-full touch-none select-none overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_35%,var(--accent),var(--surface)_70%)] focus-visible:outline-2 focus-visible:outline-primary ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
      >
        <div
          className="flex h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {srcs.map((src, i) => (
            <div key={`${src}-${i}`} className="h-full w-full shrink-0">
              <img
                src={src}
                alt={hasMultiple ? `${alt} — photo ${i + 1} of ${srcs.length}` : alt}
                draggable={false}
                fetchPriority={i === 0 ? "high" : undefined}
                className="size-full object-cover object-center transition-transform duration-150 ease-out"
                style={
                  i === active
                    ? { transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </div>

      {hasMultiple ? (
        <>
          <button
            type="button"
            onClick={() => stepSlide(-1)}
            aria-label="Previous photo"
            className={`${controlBtn} absolute left-3 top-1/2 -translate-y-1/2 rounded-full`}
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => stepSlide(1)}
            aria-label="Next photo"
            className={`${controlBtn} absolute right-3 top-1/2 -translate-y-1/2 rounded-full`}
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full glass px-2.5 py-1.5">
            {srcs.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onChange(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-primary" : "w-1.5 bg-foreground/40 hover:bg-foreground/70"}`}
              />
            ))}
          </div>
        </>
      ) : null}

      <div className="absolute bottom-3 right-3 flex gap-2">
        <button type="button" className={controlBtn} onClick={() => setZoomClamped(zoom - 0.75)} disabled={zoom === 1} aria-label="Zoom out">
          <Minus className="size-4" />
        </button>
        <button type="button" className={controlBtn} onClick={() => setZoomClamped(zoom + 0.75)} disabled={zoom === 4} aria-label="Zoom in">
          <Plus className="size-4" />
        </button>
        <button type="button" className={controlBtn} onClick={() => setZoomClamped(1)} disabled={zoom === 1} aria-label="Reset zoom">
          <RotateCcw className="size-4" />
        </button>
      </div>
      <p className="absolute left-3 top-3 rounded glass px-2.5 py-1 text-xs text-muted-foreground">
        {hasMultiple ? `${active + 1} / ${srcs.length} · Swipe or use arrows` : "Double-tap to zoom, drag to move"}
      </p>
    </div>
  );
}

/** A true 360° view: steps through photos taken around the bat as the visitor drags. */
function SpinViewer({ frames, alt }: { frames: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const count = frames.length;

  useEffect(() => {
    frames.forEach((f) => {
      const img = new Image();
      img.src = f;
    });
  }, [frames]);

  const step = (n: number) => setIndex((i) => (((i + n) % count) + count) % count);

  return (
    <div className="relative">
      <div
        role="slider"
        tabIndex={0}
        aria-label={`360 degree view of ${alt}`}
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={index + 1}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, start: index };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const perFrame = Math.max(6, e.currentTarget.clientWidth / count);
          const moved = Math.round((e.clientX - d.x) / perFrame);
          setIndex((((d.start - moved) % count) + count) % count);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        className="aspect-[4/5] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_35%,var(--accent),var(--surface)_70%)] focus-visible:outline-2 focus-visible:outline-primary"
      >
        <img src={frames[index]} alt={`${alt}, angle ${index + 1} of ${count}`} draggable={false} className="size-full object-cover object-center" />
      </div>
      <p className="absolute left-3 top-3 flex items-center gap-2 rounded glass px-2.5 py-1 text-xs text-muted-foreground">
        <Rotate3d className="size-3.5 text-primary" /> Drag left or right to rotate
      </p>
    </div>
  );
}

export function ProductViewer({
  name,
  images,
  spinImages,
}: {
  name: string;
  images: string[];
  spinImages: string[];
}) {
  const hasSpin = spinImages.length >= MIN_SPIN_FRAMES;
  const [mode, setMode] = useState<"photos" | "spin">("photos");
  const [active, setActive] = useState(0);
  const safeActive = images.length > 0 ? Math.min(active, images.length - 1) : 0;
  const photoUrls = images.map(productImageUrl);

  if (photoUrls.length === 0 && !hasSpin) {
    return (
      <div className="aspect-[4/5] overflow-hidden rounded-xl border border-border">
        <BatPlaceholder />
      </div>
    );
  }

  const showSpin = hasSpin && (mode === "spin" || photoUrls.length === 0);

  return (
    <div className="w-full space-y-4">
      {showSpin ? (
        <SpinViewer frames={spinImages.map(productImageUrl)} alt={name} />
      ) : photoUrls.length > 0 ? (
        <PhotoSliderViewer
          srcs={photoUrls}
          alt={name}
          active={safeActive}
          onChange={setActive}
        />
      ) : null}

      {photoUrls.length > 1 || (hasSpin && photoUrls.length > 0) ? (
        <div className="flex flex-wrap items-center gap-3">
          {photoUrls.length > 1
            ? images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => {
                    setActive(i);
                    setMode("photos");
                  }}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={!showSpin && i === safeActive}
                  className={`size-16 overflow-hidden rounded-md border-2 transition-colors ${!showSpin && i === safeActive ? "border-primary" : "border-border hover:border-primary/60"}`}
                >
                  <img src={productImageUrl(img)} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              ))
            : null}
          {hasSpin && photoUrls.length > 0 ? (
            <button
              type="button"
              onClick={() => setMode("spin")}
              aria-pressed={showSpin}
              className={`flex h-16 items-center gap-2 rounded-md border-2 px-4 font-display text-sm font-bold uppercase tracking-widest transition-colors ${showSpin ? "border-primary text-primary" : "border-border hover:border-primary/60"}`}
            >
              <Rotate3d className="size-5" /> 360° view
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
