import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Fades and slides its content into view once, when scrolled to. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
}) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-primary">
        {eyebrow}
      </p>
      <h2 className="display-title text-5xl sm:text-6xl">{title}</h2>
      {text ? <p className="mt-4 text-muted-foreground">{text}</p> : null}
    </Reveal>
  );
}

/** One cricket ball crossing the section, once, when it scrolls into view. */
export function BallPass() {
  return (
    <motion.div
      aria-hidden="true"
      className="motion-only pointer-events-none absolute left-0 top-6 z-10"
      initial={{ x: "-10vw", opacity: 0 }}
      whileInView={{ x: "110vw", opacity: [0, 1, 1, 0] }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 2.2, ease: "easeIn" }}
    >
      <span
        className="seam-ball relative block size-5 overflow-hidden"
        style={{ animation: "ball-spin 0.5s linear 5" }}
      >
        <span className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 border-x border-dashed border-foreground/70" />
      </span>
    </motion.div>
  );
}
