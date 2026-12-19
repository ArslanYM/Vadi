import type { Metadata } from "next";
import Link from "next/link";
import { Article, Section } from "@/components/Article";
import { repoFile } from "@/lib/site";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How Vadi chooses data, turns it into maps and charts, and words what it finds.",
};

const rules = [
  "Every number names its source, the period it covers and the method behind it.",
  "Every dataset is rebuilt by a script in the public repository. Anyone can run it and get the same output.",
  "We describe what was measured before what it might mean, and we avoid words that alarm.",
  "A cause is labelled not determined, likely or confirmed. Likely and confirmed always cite evidence.",
];

export default function MethodologyPage() {
  return (
    <Article kicker="Method" title="Methodology" lead="How Vadi chooses data, turns it into maps and charts, and words what it finds.">
      <Section heading="Four rules">
        <ul className="space-y-3">
          {rules.map((rule) => (
            <li key={rule} className="border-s-[3px] border-lake ps-4">
              {rule}
            </li>
          ))}
        </ul>
      </Section>

      <Section heading="Tree cover loss">
        <p>
          Source: Global Forest Change (Hansen et al., 2013), version GFC-2025-v1.13, from the GLAD lab at the
          University of Maryland. It is built from Landsat images at 30 m resolution.
        </p>
        <p>
          We take the pixels inside each district boundary with at least 30% canopy cover in 2000. For each year from
          2001 to 2025 we add up the ground area of those pixels flagged as lost. Pixel area is calculated from
          latitude, because pixels on a latitude and longitude grid are narrower further north.
        </p>
        <p>
          For the map, pixels are grouped into squares of 20 by 20 pixels, about 500 m wide, so that small losses stay
          visible when zoomed out. <Link href="/indicators/forest-loss/">See the forest page.</Link>
        </p>
      </Section>

      <Section heading="Glacier outlines">
        <p>
          Source: the GLIMS Glacier Database, hosted by the US National Snow and Ice Data Center. GLIMS holds several
          mappings of the same glaciers. We use two that each cover the valley with one method: submission 566
          (University of Zurich, satellite images of 4 September 2000) and submission 834 (University of Leeds, Little
          Ice Age maximum).
        </p>
        <p>
          A glacier belongs to the district that contains the centre of its outline. GLIMS is updated over time, so
          each build records the date the outlines were retrieved. <Link href="/indicators/glaciers/">See the glacier page.</Link>
        </p>
      </Section>

      <Section heading="Air quality">
        <p>
          Source: the Copernicus Atmosphere Monitoring Service global model, read through the Open-Meteo Air Quality
          API. We take hourly PM2.5 for central Srinagar from August 2022, average it into days (dropping days with
          fewer than 18 valid hours), then months and years.
        </p>
        <p>
          We compare the results with the WHO 2021 guidelines (5 µg/m³ yearly, 15 daily) and India&apos;s national
          standards (40 yearly, 60 daily). These are model estimates on a grid of about 40 km, not monitor readings,
          and every page that shows them says so. <Link href="/indicators/air-quality/">See the air page.</Link>
        </p>
      </Section>

      <Section heading="Temperature, rain and snow">
        <p>
          Source: the ERA5 reanalysis from the Copernicus Climate Change Service, read through the Open-Meteo
          Historical Weather API. We take daily values for the grid square over Srinagar from 1950 to 2025 and combine
          them by calendar year.
        </p>
        <p>
          Temperature differences are measured against the 1951 to 1980 average. The trend is a straight line fitted
          through the yearly means. Snowfall from a reanalysis is uncertain in mountains and is shown as an estimate.{" "}
          <Link href="/indicators/climate/">See the climate page.</Link>
        </p>
      </Section>

      <Section heading="Boundaries and the base map">
        <p>
          District outlines come from geoBoundaries (gbOpen, India ADM2, 2021). Other sources draw them slightly
          differently, which changes totals by a small amount.
        </p>
        <p>
          The base map uses OpenStreetMap data served by OpenFreeMap, with terrain from open elevation tiles. Vadi
          draws no national or state borders. It is a map of land, water, forest and ice.
        </p>
      </Section>

      <Section heading="Known limits">
        <p>
          Satellite and model records are strong at showing where and when change happened and weak at showing why.
          They miss small changes, and mountains add shadow, snow and cloud. Each indicator page lists what its data
          cannot show.
        </p>
        <p>
          The technical version of this page, with formulas and parameters, is in{" "}
          <a href={repoFile("docs/methodology.md")}>docs/methodology.md</a>.
        </p>
      </Section>
    </Article>
  );
}
