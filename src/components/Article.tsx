import type { ReactNode } from "react";

/** Shared shell for reading pages: a dark title band, then the content on paper. */
export function Article({ kicker, title, lead, children }: { kicker?: string; title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <article>
      <header className="bg-night text-snow">
        <div className="mx-auto max-w-[52rem] px-5 pt-12 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
          {kicker && <p className="mb-4 text-sm font-medium text-saffron">{kicker}</p>}
          <h1 className="font-display text-[2.9rem] leading-[1] tracking-[-0.015em] text-balance sm:text-[4.4rem]">{title}</h1>
          <p className="mt-6 max-w-[40rem] text-lg text-mist sm:text-xl">{lead}</p>
        </div>
      </header>
      <div className="mx-auto max-w-[52rem] px-5 py-10 sm:px-8 sm:py-14">{children}</div>
    </article>
  );
}

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-12 first:mt-0">
      <h2 className="font-display text-[2rem] leading-tight">{heading}</h2>
      <div className="prose mt-3 text-[1.05rem]">{children}</div>
    </section>
  );
}

/** A chart with its title above and a note below. */
export function Figure({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <figure className="mt-10 rounded-3xl bg-surface p-5 shadow-card sm:p-7">
      <figcaption className="mb-4 text-lg font-semibold">{title}</figcaption>
      {children}
      {note && <p className="mt-4 text-sm text-muted">{note}</p>}
    </figure>
  );
}

/** Headline numbers in a row. */
export function Facts({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="border-t-2 border-ink pt-3">
          <dd className="figure text-[2.4rem]">{item.value}</dd>
          <dt className="mt-1.5 text-sm text-muted">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}
