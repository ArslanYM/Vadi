import type { Metadata } from "next";
import { Article, Facts, Figure, Section } from "@/components/Article";
import { CauseLabel } from "@/components/CauseLabel";
import { Bars } from "@/components/charts/Bars";
import { WarmingStripes } from "@/components/charts/WarmingStripes";
import { SourcesPanel } from "@/components/SourcesPanel";
import { loadClimate } from "@/lib/data";
import { num } from "@/lib/format";
import { anomalyColor } from "@/lib/scales";
import { asset } from "@/lib/site";
import { sources } from "@/lib/sources";

const { meta, years } = loadClimate();
const [b0, b1] = meta.baseline_period;
const [r0, r1] = meta.recent_period;
const signed = (value: number, digits = 1) => `${value > 0 ? "+" : ""}${num(value, digits)}`;
const snowChange = (100 * (meta.recent_snowfall_cm - meta.baseline_snowfall_cm)) / meta.baseline_snowfall_cm;
const lead = `Over ${r0} to ${r1}, Srinagar averaged ${num(meta.recent_mean_temp_c, 1)} °C, which is ${signed(meta.recent_anomaly_c)} °C compared with ${b0} to ${b1}. Estimated yearly snowfall went from about ${num(meta.baseline_snowfall_cm)} cm to ${num(meta.recent_snowfall_cm)} cm.`;

export const metadata: Metadata = {
  title: "Temperature and snow in Srinagar since 1950",
  description: lead,
  openGraph: { images: [{ url: asset("/og/climate.png"), width: 1200, height: 630 }] },
};

export default function ClimatePage() {
  return (
    <Article kicker="Climate" title="Temperature and snow in Srinagar since 1950" lead={lead}>
      <Facts
        items={[
          { value: `${signed(meta.recent_anomaly_c)} °C`, label: `${r0} to ${r1}, compared with ${b0} to ${b1}` },
          { value: `${signed(meta.trend_c_per_decade, 2)} °C`, label: `per decade, trend over ${meta.period.start} to ${meta.period.end}` },
          { value: String(meta.warmest_year), label: "warmest year on this record" },
          { value: `${signed(snowChange, 0)}%`, label: `estimated snowfall, ${r0} to ${r1} against ${b0} to ${b1}` },
        ]}
      />

      <Figure title="Each year's temperature as one stripe" note={`Blue: cooler than the ${b0} to ${b1} average. Red: warmer.`}>
        <WarmingStripes years={years} className="h-36 sm:h-48" />
      </Figure>

      <Figure
        title={`Yearly mean temperature, difference from ${b0} to ${b1}, in °C`}
        note="Bars above zero are warmer than the baseline, bars below are cooler."
      >
        <Bars
          data={years.map((year) => ({ label: String(year.year), value: year.anomaly, color: anomalyColor(year.anomaly) }))}
          unit="°C"
          digits={2}
          tickEvery={10}
          ariaLabel="Bar chart of yearly temperature difference from the 1951 to 1980 average"
        />
      </Figure>

      <Figure
        title="Estimated snowfall each year, in cm"
        note="Snowfall is the least certain number on this page: a 25 km model square blends valley floor and mountain slopes. Read the direction, not the exact centimetres."
      >
        <Bars
          data={years.map((year) => ({ label: String(year.year), value: year.snow }))}
          unit="cm"
          digits={0}
          tickEvery={10}
          color="#2f86c4"
          ariaLabel="Bar chart of estimated yearly snowfall"
        />
      </Figure>

      <Figure title="Rain and snow combined each year, in mm of water">
        <Bars
          data={years.map((year) => ({ label: String(year.year), value: year.precip }))}
          unit="mm"
          digits={0}
          tickEvery={10}
          color="#0e6a64"
          ariaLabel="Bar chart of yearly precipitation"
        />
      </Figure>

      <div className="mt-14">
        <Section heading="What this shows">
          <p>
            ERA5 is a reconstruction of past weather made by the European Centre for Medium-Range Weather Forecasts. It
            feeds decades of observations from stations, balloons and satellites into a weather model to produce a
            complete, gap-free record for every place, back to 1950.
          </p>
          <p>
            We take the grid square over Srinagar, average each year, and compare it with the {b0} to {b1} average,
            the baseline climate scientists commonly use.
          </p>
        </Section>
        <Section heading="What this cannot show">
          <p>
            A reanalysis is not a thermometer. Its values for Srinagar can differ from the readings of the India
            Meteorological Department&apos;s station in the city, especially in a valley surrounded by high mountains
            and in the early decades when observations were sparse.
          </p>
          <p>
            One grid square says nothing about differences within the valley, such as between the city and high
            pastures. Station records would be a valuable second source.
          </p>
        </Section>
      </div>

      <CauseLabel level="Likely">
        <p>
          The IPCC&apos;s Sixth Assessment Report (2021) states that it is unequivocal that human influence has warmed
          the atmosphere, ocean and land, and reports warming across South Asia. We mark the cause as likely for this
          single location because local factors, such as the growth of the city, also affect temperature, and no study
          cited here separates them for Srinagar.
        </p>
      </CauseLabel>

      <SourcesPanel
        sources={[{ ...sources.era5, period: `${meta.period.start} to ${meta.period.end}` }]}
        method={`Daily mean temperature, precipitation and snowfall for the ERA5 grid point nearest 34.08°N, 74.80°E, aggregated by calendar year. Anomalies are relative to the ${b0} to ${b1} mean. The trend is a least-squares line through the yearly means.`}
        pipeline={meta.pipeline}
        command="python -m data.pipelines.climate"
        downloads={[
          { label: "Yearly (CSV)", file: "climate/srinagar.annual.csv" },
          { label: "meta.json", file: "climate/meta.json" },
        ]}
      />
    </Article>
  );
}
