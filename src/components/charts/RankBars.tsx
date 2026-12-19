type Row = { label: string; value: number; note?: string };

/**
 * A ranked list with bars: plain HTML, readable without JavaScript, and each
 * value is written out so nothing depends on colour or on hovering.
 */
export function RankBars({ rows, unit, digits = 0, color = "bg-ember-deep" }: { rows: Row[]; unit: string; digits?: number; color?: string }) {
  const widest = Math.max(...rows.map((row) => row.value));
  const format = new Intl.NumberFormat("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <ol className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} className="grid grid-cols-[6.5rem_1fr] items-center gap-x-3 sm:grid-cols-[8rem_1fr]">
          <span className="font-medium">{row.label}</span>
          <span className="flex items-center gap-3">
            <span className={`block h-6 min-w-[3px] rounded-e-[4px] ${color}`} style={{ width: `${(row.value / widest) * 70}%` }} />
            <span className="text-sm whitespace-nowrap tabular-nums">
              <span className="font-semibold">{format.format(row.value)}</span> {unit}
              {row.note && <span className="text-muted"> · {row.note}</span>}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
