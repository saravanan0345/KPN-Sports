import { cn } from "@/lib/utils";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn("size-5", className)}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.06c-.24.69-1.42 1.32-1.96 1.4-.5.08-1.14.11-1.84-.12-.42-.13-.97-.31-1.67-.61-2.94-1.27-4.86-4.23-5-4.43-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37l.57.01c.18.01.43-.07.67.51.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.07.18-.2.74-.86.94-1.16.2-.3.39-.25.66-.15.27.1 1.72.81 2.01.96.3.15.49.22.57.34.07.13.07.72-.17 1.41Z" />
    </svg>
  );
}

/** A red leather cricket ball with a stitched seam. */
export function CricketBall({ className, spin = false }: { className?: string; spin?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("seam-ball relative inline-block size-8 overflow-hidden", className)}
      style={spin ? { animation: "ball-spin 1.1s linear infinite" } : undefined}
    >
      <span className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 border-x border-dashed border-foreground/70" />
    </span>
  );
}

/** Neutral stand-in shown when a product has no photo yet. */
export function BatPlaceholder({ label = "Photo coming soon" }: { label?: string }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-3 bg-linear-to-b from-secondary to-surface text-muted-foreground">
      <svg viewBox="0 0 60 200" className="h-2/3 opacity-40" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <rect x="24" y="4" width="12" height="62" rx="5" />
        <path d="M14 72 Q30 62 46 72 V186 Q30 198 14 186 Z" />
      </svg>
      <span className="font-display text-sm font-semibold uppercase tracking-[0.2em]">{label}</span>
    </div>
  );
}
