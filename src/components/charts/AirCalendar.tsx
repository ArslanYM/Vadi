import type { AirDay } from "@/lib/data";
import { pm25Bands, pm25Color } from "@/lib/scales";

const monthStarts = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const monthLetters = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

/** Day of the year, 0 to 365, with 29 February folded onto slot 59 so months line up. */
function slot(date: string): number {
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  return monthStarts[month - 1] + day - 1;
}

/**
 * Every day as one thin stripe, one row per year, coloured by PM2.5 band.
 * Winters show up as dark red blocks at both ends of each row.
 */
export function AirCalendar({ days }: { days: AirDay[] }) {
  const years = [...new Set(days.map((day) => day.date.slice(0, 4)))];
  const byYear = Object.fromEntries(years.map((year) => [year, new Map<number, AirDay>()]));
  for (const day of days) byYear[day.date.slice(0, 4)].set(slot(day.date), day);

  return (
    <figure>
      <div role="img" aria-label="Daily PM2.5 in Srinagar, one row per year. Winter months are the most polluted in every year.">
        <div className="ms-11 flex text-xs text-muted" aria-hidden>
          {monthLetters.map((letter, index) => (
            <span key={index} className="flex-1">
              {letter}
            </span>
          ))}
        </div>
        {years.map((year) => (
          <div key={year} className="mt-1.5 flex items-center gap-2">
            <span className="w-9 shrink-0 text-xs text-muted tabular-nums">{year}</span>
            <div className="flex h-9 flex-1 overflow-hidden rounded-md bg-line/60">
              {Array.from({ length: 365 }, (_, index) => {
                const day = byYear[year].get(index);
                return (
                  <span
                    key={index}
                    className="flex-1"
                    title={day ? `${day.date}: ${day.pm25} µg/m³` : undefined}
                    style={day ? { background: pm25Color(day.pm25) } : undefined}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
        {pm25Bands.map((band) => (
          <span key={band.label} className="flex items-center gap-1.5">
            <span className="size-3 rounded-[3px]" style={{ background: band.color }} />
            {band.label}
          </span>
        ))}
        <span>µg/m³, daily mean</span>
      </figcaption>
    </figure>
  );
}
