import type { Messages } from "@/i18n/messages";

export type CauseLevel = "notDetermined" | "likely" | "confirmed";

/**
 * How sure we are about *why* something changed. The level is always written
 * in words; colour only supports it.
 */
export function CauseLabel({ level, t, children }: { level: CauseLevel; t: Messages["indicator"]; children: string }) {
  const label = { notDetermined: t.causeNotDetermined, likely: t.causeLikely, confirmed: t.causeConfirmed }[level];
  const tone = {
    notDetermined: "border-line bg-paper",
    likely: "border-saffron/60 bg-saffron/10",
    confirmed: "border-lake/50 bg-lake/10",
  }[level];
  return (
    <section className={`mt-10 rounded-2xl border p-5 sm:p-6 ${tone}`}>
      <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-semibold text-muted">{t.cause}</span>
        <span className="font-display text-2xl leading-tight font-medium">{label}</span>
      </h2>
      <p className="mt-2 text-[1.03rem]">{children}</p>
    </section>
  );
}
