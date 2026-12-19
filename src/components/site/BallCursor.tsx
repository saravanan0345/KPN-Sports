import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/** A small cricket ball that trails the pointer. Desktop only; off for reduced motion and touch. */
export function BallCursor() {
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });

  useEffect(() => {
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(ok);
    if (!ok) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX + 14);
      y.set(e.clientY + 14);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!enabled) return null;
  return (
    <motion.span
      aria-hidden="true"
      className="seam-ball pointer-events-none fixed left-0 top-0 z-[90] block size-3.5"
      style={{ x: sx, y: sy }}
    />
  );
}
