import type { ReactNode } from "react";

/** Shared page shell for reading pages: a title, a lead sentence, then content. */
export function Article({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-[46rem] px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="font-display text-[2.4rem] leading-[1.08] font-medium tracking-[-0.015em] text-balance sm:text-[3.2rem]">
        {title}
      </h1>
      <p className="mt-5 text-lg text-muted sm:text-xl">{lead}</p>
      <div className="mt-10">{children}</div>
    </article>
  );
}

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-10 first:mt-0">
      <h2 className="font-display text-2xl leading-tight font-medium">{heading}</h2>
      <div className="prose mt-3 text-[1.03rem]">{children}</div>
    </section>
  );
}

export function Paragraphs({ items }: { items: string[] }) {
  return items.map((text) => <p key={text}>{text}</p>);
}
