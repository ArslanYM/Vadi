import type { ClimateYear } from "@/lib/data";
import { anomalyColor } from "@/lib/scales";

/**
 * One stripe per year, coloured by how much warmer (red) or cooler (blue)
 * the year was than the 1951-1980 average. No axes: the pattern is the message.
 * Exact values are in the bar chart and CSV on the climate page.
 */
export function WarmingStripes({ years, className = "h-40" }: { years: ClimateYear[]; className?: string }) {
  const first = years[0].year;
  const last = years[years.length - 1].year;
  return (
    <figure>
      <div
        role="img"
        aria-label={`Stripes showing each year's temperature in Srinagar from ${first} to ${last} compared with the 1951 to 1980 average. Recent years are mostly warmer.`}
        className={`flex w-full overflow-hidden rounded-xl ${className}`}
      >
        {years.map((year) => (
          <span
            key={year.year}
            title={`${year.year}: ${year.anomaly > 0 ? "+" : ""}${year.anomaly.toFixed(2)} °C`}
            className="flex-1"
            style={{ background: anomalyColor(year.anomaly) }}
          />
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-xs tabular-nums opacity-70">
        <span>{first}</span>
        <span>each stripe is one year</span>
        <span>{last}</span>
      </figcaption>
    </figure>
  );
}
