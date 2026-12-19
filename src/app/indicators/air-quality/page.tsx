import type { Metadata } from "next";
import { Article, Facts, Figure, Section } from "@/components/Article";
import { CauseLabel } from "@/components/CauseLabel";
import { AirCalendar } from "@/components/charts/AirCalendar";
import { Bars } from "@/components/charts/Bars";
import { SourcesPanel } from "@/components/SourcesPanel";
import { loadAir } from "@/lib/data";
import { monthNames, num } from "@/lib/format";
import { pm25Color } from "@/lib/scales";
import { asset } from "@/lib/site";
import { sources } from "@/lib/sources";

const { meta, days, months } = loadAir();
const g = meta.guidelines_ug_m3;
const yearKeys = Object.keys(meta.full_years).sort();
const latestYear = yearKeys[yearKeys.length - 1];
const latest = meta.full_years[latestYear];
const worst = monthNames[meta.most_polluted_month - 1];
const best = monthNames[meta.cleanest_month - 1];
const lead = `In ${latestYear}, Srinagar's air held an estimated ${num(latest.mean_pm25)} micrograms of fine particles (PM2.5) per cubic metre on average. The World Health Organization's guideline is ${g.who_annual}; India's national standard is ${g.india_annual}. Winter is far worse than summer.`;

export const metadata: Metadata = {
  title: "Air quality in Srinagar",
  description: lead,
  openGraph: { images: [{ url: asset("/og/air-quality.png"), width: 1200, height: 630 }] },
};

export default function AirQualityPage() {
  return (
    <Article kicker="Air" title="Air quality in Srinagar" lead={lead}>
      <Facts
        items={[
          { value: num(latest.mean_pm25), label: `µg/m³ average PM2.5 in ${latestYear}` },
          { value: `${num(latest.mean_pm25 / g.who_annual)}×`, label: `the WHO annual guideline of ${g.who_annual}` },
          { value: num(latest.days_above_who_15), label: `of ${latest.days} days above the WHO daily guideline` },
          { value: num(latest.days_above_india_60), label: `days above India's daily standard of ${g.india_24h}` },
        ]}
      />

      <p className="mt-8 rounded-2xl border border-saffron/70 bg-saffron/10 p-4 text-[0.97rem]">
        <strong>These are model estimates, not monitor readings.</strong> They come from a European atmospheric model
        with grid squares about 40 km wide, so they describe the wider Srinagar area and smooth out street-level
        peaks. Readings from ground monitors can be higher or lower.
      </p>

      <Figure title="Every day since August 2022" note="One thin stripe per day, one row per year. Hover or tap a stripe for its value.">
        <AirCalendar days={days} />
      </Figure>

      <Figure
        title="Average PM2.5 by calendar month, in µg/m³"
        note={`Averaged over all years on record. ${worst} is the most polluted month and ${best} the cleanest.`}
      >
        <Bars
          data={Object.entries(meta.mean_by_calendar_month).map(([month, value]) => ({
            label: monthNames[Number(month) - 1].slice(0, 3),
            value,
            color: pm25Color(value),
          }))}
          unit="µg/m³"
          tickEvery={1}
          ariaLabel="Bar chart of average PM2.5 for each calendar month"
          references={[
            { value: g.who_24h, label: `WHO daily guideline (${g.who_24h})` },
            { value: g.india_24h, label: `India daily standard (${g.india_24h})` },
          ]}
        />
      </Figure>

      <Figure title="Monthly average PM2.5 since 2022, in µg/m³">
        <Bars
          data={months.map((month) => ({ label: month.month, value: month.pm25, color: pm25Color(month.pm25) }))}
          unit="µg/m³"
          tickEvery={6}
          ariaLabel="Bar chart of monthly average PM2.5 from August 2022"
        />
      </Figure>

      <Figure title="Year by year">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] text-start text-[0.95rem]">
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-2 text-start font-medium">Year</th>
                <th scope="col" className="py-2 text-end font-medium">Average PM2.5</th>
                <th scope="col" className="py-2 text-end font-medium">Days above WHO ({g.who_24h})</th>
                <th scope="col" className="py-2 text-end font-medium">Days above India ({g.india_24h})</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {yearKeys.map((year) => (
                <tr key={year} className="border-t border-line">
                  <th scope="row" className="py-2.5 text-start font-semibold">{year}</th>
                  <td className="py-2.5 text-end">{num(meta.full_years[year].mean_pm25, 1)}</td>
                  <td className="py-2.5 text-end">{meta.full_years[year].days_above_who_15}</td>
                  <td className="py-2.5 text-end">{meta.full_years[year].days_above_india_60}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Figure>

      <div className="mt-14">
        <Section heading="What this shows">
          <p>
            PM2.5 means particles smaller than 2.5 thousandths of a millimetre: smoke, soot and dust fine enough to
            reach deep into the lungs. It is the air pollutant most closely linked to harm to health.
          </p>
          <p>
            The Copernicus Atmosphere Monitoring Service combines satellite observations, emission inventories and
            weather into an hourly estimate for every place on Earth. We take the estimate for central Srinagar and
            average it into days, months and years.
          </p>
        </Section>
        <Section heading="What this cannot show">
          <p>
            A model square 40 km wide cannot see a busy junction, a brick kiln or a neighbourhood burning wood on a cold
            night. It is reliable for the seasonal pattern and for comparing years, less so for any single day, and it
            is not a substitute for monitors on the ground.
          </p>
          <p>
            The record starts in August 2022, so it is too short to show a long-term trend. Ground monitor data from
            the Central Pollution Control Board is planned as a second, independent series.
          </p>
        </Section>
      </div>

      <CauseLabel level="Not determined">
        <p>
          The estimates show when the air is worst, not where the particles come from. The winter peak fits what air
          quality studies of the valley describe: more burning of wood and coal for heat, and cold, still air that
          traps smoke near the ground. This dataset cannot confirm the share of each source.
        </p>
      </CauseLabel>

      <SourcesPanel
        sources={[{ ...sources.cams, period: `${meta.period.start} to ${meta.period.end}` }]}
        method="Hourly modelled PM2.5 at 34.08°N, 74.80°E averaged into daily means (days with fewer than 18 valid hours are dropped), then into months and years."
        pipeline={meta.pipeline}
        command="python -m data.pipelines.air_quality"
        retrieved={meta.period.end}
        downloads={[
          { label: "Daily (CSV)", file: "air/srinagar.pm25.daily.csv" },
          { label: "Monthly (CSV)", file: "air/srinagar.pm25.monthly.csv" },
          { label: "meta.json", file: "air/meta.json" },
        ]}
      />
    </Article>
  );
}
