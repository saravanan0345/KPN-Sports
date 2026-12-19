import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: ReactNode; text?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div aria-hidden="true" className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.35em] text-primary">{eyebrow}</p>
        <h1 className="display-title text-5xl sm:text-7xl">{title}</h1>
        {text ? <p className="mt-5 max-w-2xl text-muted-foreground">{text}</p> : null}
      </div>
    </section>
  );
}

export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="KPN SPORTS" title={title} />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_p]:text-muted-foreground [&_p]:leading-relaxed">
        {children}
      </div>
    </>
  );
}
