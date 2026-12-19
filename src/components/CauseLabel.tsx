export type CauseLevel = "Not determined" | "Likely" | "Confirmed";

/**
 * How sure we are about *why* something changed. The level is always written
 * in words; colour only supports it. Rules: docs/writing-guide.md.
 */
export function CauseLabel({ level, children }: { level: CauseLevel; children: React.ReactNode }) {
  const tone = {
    "Not determined": "border-line bg-surface",
    Likely: "border-saffron/70 bg-saffron/10",
    Confirmed: "border-lake/50 bg-lake/10",
  }[level];
  return (
    <section className={`mt-12 rounded-3xl border p-5 sm:p-7 ${tone}`}>
      <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-semibold text-muted">Cause</span>
        <span className="font-display text-[2rem] leading-tight">{level}</span>
      </h2>
      <div className="prose mt-2 text-[1.05rem]">{children}</div>
    </section>
  );
}
