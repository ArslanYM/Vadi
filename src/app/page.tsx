import Link from "next/link";
import { AirCalendar } from "@/components/charts/AirCalendar";
import { RankBars } from "@/components/charts/RankBars";
import { WarmingStripes } from "@/components/charts/WarmingStripes";
import { MapExplorerLoader } from "@/components/map/MapExplorerLoader";
import { loadAir, loadClimate, loadForest, loadGlaciers } from "@/lib/data";
import { monthNames, num } from "@/lib/format";
import { pm25Color } from "@/lib/scales";
import { newIssue, site } from "@/lib/site";

export default function HomePage() {
  // Read at build time, so every number below is in the HTML before any JavaScript runs.
  const forest = loadForest();
  const glaciers = loadGlaciers();
  const air = loadAir();
  const climate = loadClimate();

  const airYears = Object.keys(air.meta.full_years).sort();
  const latestAirYear = airYears[airYears.length - 1];
  const latestAir = air.meta.full_years[latestAirYear];
  const g2000 = glaciers.meta.epochs["2000"];
  const gLia = glaciers.meta.epochs.lia;
  const maxLoss = Math.max(...forest.years.map((year) => year.lossHa));
  const seasonal = Object.entries(air.meta.mean_by_calendar_month).map(([month, value]) => ({ month: Number(month), value }));
  const maxSeasonal = Math.max(...seasonal.map((entry) => entry.value));
  const warming = climate.meta.recent_anomaly_c;

  return (
    <>
      <MapExplorerLoader
        years={forest.years}
        byDistrict={forest.byDistrict}
        districts={forest.meta.districts}
        glaciers={glaciers.districts}
        valley={{ forest2000Ha: forest.meta.forest_2000_ha, glaciers2000: g2000.outlines, glacierKm2: g2000.total_area_km2 }}
      />

      {/* Four indicators, each drawn in the form that suits its data. */}
      <section aria-labelledby="glance" className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24">
        <h2 id="glance" className="max-w-2xl font-display text-[2.6rem] leading-[1.02] text-balance sm:text-[3.6rem]">
          Four ways the valley is being measured
        </h2>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Each figure comes from a public dataset and a script anyone can rerun. Open one to see the evidence and its
          limits.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <IndicatorCard
            href="/indicators/forest-loss/"
            name="Tree cover loss"
            figure={num(forest.meta.total_loss_ha)}
            unit="hectares"
            line={`lost across ten districts, ${forest.meta.period.start} to ${forest.meta.period.end}. That is ${num(forest.meta.total_loss_pct_of_2000_forest, 2)}% of the forest standing in 2000.`}
            source="Landsat satellites · University of Maryland"
          >
            <div className="flex h-24 items-end gap-[3px]" aria-hidden>
              {forest.years.map((year) => (
                <span key={year.year} className="min-h-[2px] flex-1 rounded-t-[3px] bg-ember-deep" style={{ height: `${(year.lossHa / maxLoss) * 100}%` }} />
              ))}
            </div>
          </IndicatorCard>

          <IndicatorCard
            href="/indicators/glaciers/"
            name="Glaciers"
            figure={num(g2000.total_area_km2, 1)}
            unit="km² of ice"
            line={`in ${num(g2000.outlines)} glaciers mapped in 2000. At their Little Ice Age peak the mapped glaciers covered about ${num(gLia.total_area_km2)} km².`}
            source="GLIMS Glacier Database · NSIDC"
          >
            {/* Two circles whose areas match the two glacier areas. */}
            <div className="flex h-24 items-center gap-4" aria-hidden>
              <span className="grid size-24 place-items-center rounded-full border border-dashed border-ice bg-ice/15">
                <span
                  className="rounded-full bg-ice"
                  style={{ width: `${Math.sqrt(g2000.total_area_km2 / gLia.total_area_km2) * 100}%`, aspectRatio: "1" }}
                />
              </span>
              <span className="text-xs text-muted">
                Dashed: Little Ice Age peak
                <br />
                Solid: year 2000
              </span>
            </div>
          </IndicatorCard>

          <IndicatorCard
            href="/indicators/air-quality/"
            name="Air in Srinagar"
            figure={num(latestAir.mean_pm25)}
            unit="µg/m³ of PM2.5"
            line={`average for ${latestAirYear}, a model estimate. The WHO guideline is ${air.meta.guidelines_ug_m3.who_annual}. ${monthNames[air.meta.most_polluted_month - 1]} is the most polluted month.`}
            source="Copernicus CAMS model"
          >
            <div className="flex h-24 items-end gap-1" aria-hidden>
              {seasonal.map((entry) => (
                <span key={entry.month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="w-full rounded-t-[3px]" style={{ height: `${(entry.value / maxSeasonal) * 72}px`, background: pm25Color(entry.value) }} />
                  <span className="text-[10px] text-muted">{monthNames[entry.month - 1][0]}</span>
                </span>
              ))}
            </div>
          </IndicatorCard>

          <IndicatorCard
            href="/indicators/climate/"
            name="Temperature and snow"
            figure={`${warming > 0 ? "+" : ""}${num(warming, 1)}`}
            unit="°C"
            line={`Srinagar in ${climate.meta.recent_period[0]} to ${climate.meta.recent_period[1]}, compared with ${climate.meta.baseline_period[0]} to ${climate.meta.baseline_period[1]}. Estimated yearly snowfall went from ${num(climate.meta.baseline_snowfall_cm)} to ${num(climate.meta.recent_snowfall_cm)} cm.`}
            source="ERA5 reanalysis · Copernicus"
          >
            <WarmingStripes years={climate.years} className="h-16" />
          </IndicatorCard>
        </div>
      </section>

      {/* Climate: the stripes, full width. */}
      <section aria-labelledby="stripes" className="bg-night text-snow">
        <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-end">
            <h2 id="stripes" className="font-display text-[2.6rem] leading-[1.02] text-balance sm:text-[3.6rem]">
              {climate.meta.period.end - climate.meta.period.start + 1} years of Srinagar&apos;s temperature, one stripe each
            </h2>
            <p className="text-lg text-mist">
              Blue years were cooler than the {climate.meta.baseline_period[0]} to {climate.meta.baseline_period[1]} average,
              red years warmer. The warmest year on this record is {climate.meta.warmest_year}. The long-term trend is{" "}
              {num(climate.meta.trend_c_per_decade, 2)} °C per decade.
            </p>
          </div>
          <div className="mt-10">
            <WarmingStripes years={climate.years} className="h-44 sm:h-64" />
          </div>
          <p className="mt-6">
            <Link href="/indicators/climate/" className="font-medium underline decoration-saffron decoration-2 underline-offset-4">
              See temperature, rain and snowfall year by year
            </Link>
          </p>
        </div>
      </section>

      {/* Forest by district + air calendar. */}
      <section className="mx-auto grid max-w-[1200px] gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="font-display text-[2.2rem] leading-[1.05] text-balance sm:text-[2.8rem]">Where tree cover was lost</h2>
          <p className="mt-3 text-muted">
            Hectares lost per district, {forest.meta.period.start} to {forest.meta.period.end}, with the share of each
            district&apos;s year-2000 forest.
          </p>
          <div className="mt-8">
            <RankBars
              unit="ha"
              rows={[...forest.meta.districts]
                .sort((a, b) => b.total_loss_ha - a.total_loss_ha)
                .map((district) => ({ label: district.name, value: district.total_loss_ha, note: `${num(district.loss_pct_of_2000_forest, 2)}%` }))}
            />
          </div>
          <p className="mt-6 text-sm text-muted">
            Satellites catch clearings, not single felled trees.{" "}
            <Link href="/indicators/forest-loss/" className="text-lake underline underline-offset-4">
              What this can and cannot show
            </Link>
          </p>
        </div>
        <div>
          <h2 className="font-display text-[2.2rem] leading-[1.05] text-balance sm:text-[2.8rem]">Every day of Srinagar&apos;s air</h2>
          <p className="mt-3 text-muted">
            Estimated fine-particle pollution (PM2.5) for each day since August 2022. In {latestAirYear},{" "}
            {num(latestAir.days_above_who_15)} of {latestAir.days} days were above the WHO daily guideline.
          </p>
          <div className="mt-8">
            <AirCalendar days={air.days} />
          </div>
          <p className="mt-6 text-sm text-muted">
            These are model estimates on a 40 km grid, not monitor readings.{" "}
            <Link href="/indicators/air-quality/" className="text-lake underline underline-offset-4">
              How to read this
            </Link>
          </p>
        </div>
      </section>

      {/* Why trust it, and how to help. */}
      <section aria-labelledby="trust" className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24">
          <h2 id="trust" className="max-w-2xl font-display text-[2.6rem] leading-[1.02] text-balance sm:text-[3.6rem]">
            Check it yourself
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Every number has a source",
                text: "Each page names the dataset, its version, the period covered and the licence, and lets you download the data.",
              },
              {
                title: "Every dataset can be rebuilt",
                text: "The scripts are public and need no account. Run one command and compare your numbers with ours.",
              },
              {
                title: "Causes are labelled, not assumed",
                text: "We say what was measured first. Why it changed is marked not determined, likely or confirmed, with evidence.",
              },
            ].map((item) => (
              <div key={item.title} className="border-t-2 border-ink pt-4">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-muted">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/methodology/" className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-snow hover:bg-lake-deep">
              Read the methodology
            </Link>
            <a href={newIssue("data-correction.yml")} className="inline-flex min-h-12 items-center rounded-full border border-ink/25 px-6 font-medium hover:bg-ink/5">
              Report an error
            </a>
            <a href={`${site.repo}/blob/main/CONTRIBUTING.md`} className="inline-flex min-h-12 items-center rounded-full border border-ink/25 px-6 font-medium hover:bg-ink/5">
              Help build Vadi
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function IndicatorCard(props: {
  href: string;
  name: string;
  figure: string;
  unit: string;
  line: string;
  source: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={props.href}
      className="group flex flex-col rounded-3xl bg-surface p-6 shadow-card transition-shadow hover:shadow-[0_2px_4px_rgb(16_32_27/0.08),0_24px_48px_-16px_rgb(16_32_27/0.3)] sm:p-8"
    >
      <h3 className="flex items-center justify-between text-sm font-semibold text-muted">
        {props.name}
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-2 transition-transform group-hover:translate-x-1">
          <path d="M2 8h11M9 4l4 4-4 4" />
        </svg>
      </h3>
      <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
        <span className="figure text-[4.5rem] sm:text-[5.5rem]">{props.figure}</span>
        <span className="text-lg text-muted">{props.unit}</span>
      </p>
      <p className="mt-3 max-w-md text-[0.97rem]">{props.line}</p>
      <div className="mt-6 flex-1 content-end">{props.children}</div>
      <p className="mt-5 border-t border-line pt-4 text-xs text-muted">{props.source}</p>
    </Link>
  );
}
