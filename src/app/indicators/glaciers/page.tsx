import type { Metadata } from "next";
import Link from "next/link";
import { Article, Facts, Figure, Section } from "@/components/Article";
import { CauseLabel } from "@/components/CauseLabel";
import { SourcesPanel } from "@/components/SourcesPanel";
import { loadGlaciers } from "@/lib/data";
import { num } from "@/lib/format";
import { asset } from "@/lib/site";
import { sources } from "@/lib/sources";

const { meta, districts } = loadGlaciers();
const lia = meta.epochs.lia;
const y2000 = meta.epochs["2000"];
const lead = `In September 2000, satellite images showed ${num(y2000.outlines)} glaciers covering ${num(y2000.total_area_km2, 1)} km² in the Kashmir valley's districts. The moraines they left behind suggest that at their Little Ice Age peak, the mapped glaciers covered about ${num(lia.total_area_km2)} km².`;

export const metadata: Metadata = {
  title: "Glaciers of the Kashmir valley",
  description: lead,
  openGraph: { images: [{ url: asset("/og/glaciers.png"), width: 1200, height: 630 }] },
};

export default function GlaciersPage() {
  const widest = Math.max(...districts.map((row) => Math.max(row.lia, row.y2000)));

  return (
    <Article kicker="Glaciers" title="Glaciers of the Kashmir valley" lead={lead}>
      <Facts
        items={[
          { value: num(y2000.outlines), label: "glaciers mapped in September 2000" },
          { value: num(y2000.total_area_km2, 1), label: "km² of ice in 2000" },
          { value: num(lia.total_area_km2), label: "km² at the Little Ice Age peak (reconstructed)" },
          { value: districts[0].district, label: `district with most ice (${num(districts[0].y2000, 1)} km²)` },
        ]}
      />

      <Figure
        title="Mapped glacier area by district, in km²"
        note="Pale dashed bars: Little Ice Age peak, reconstructed. Solid bars: September 2000, from satellite. The two were mapped by different teams with different methods, so read the gap as an indication, not a precise loss."
      >
        <ul className="space-y-5">
          {districts.map((row) => (
            <li key={row.district}>
              <p className="font-medium">{row.district}</p>
              <div className="mt-1.5 space-y-1.5">
                <Bar width={(row.lia / widest) * 78} value={row.lia} style="border border-dashed border-ice bg-ice/15" />
                <Bar width={(row.y2000 / widest) * 78} value={row.y2000} style="bg-ice" />
              </div>
            </li>
          ))}
        </ul>
      </Figure>

      <p className="mt-8">
        <Link href="/?l=ice2000,iceLia" className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-snow hover:bg-lake-deep">
          See them on the map
        </Link>
      </p>

      <div className="mt-14">
        <Section heading="What this shows">
          <p>
            The map draws two sets of outlines from the GLIMS Glacier Database. One was traced by the University of
            Zurich from satellite images of 4 September 2000. The other is a University of Leeds reconstruction of each
            glacier&apos;s largest extent during the Little Ice Age, drawn from the ridges of rock (moraines) the ice
            pushed up.
          </p>
          <p>A glacier is counted in the district that contains its centre point.</p>
        </Section>
        <Section heading="What this cannot show">
          <p>
            The two mappings were made by different teams with different methods and do not cover exactly the same set
            of glaciers. The Little Ice Age peak happened at different times for different glaciers, and its dating is
            uncertain by centuries.
          </p>
          <p>
            Vadi does not yet show an outline newer than 2000, so this page says nothing about the last 25 years.
            Adding a recent, peer-reviewed inventory is the most wanted contribution to this page.
          </p>
        </Section>
      </div>

      <CauseLabel level="Likely">
        <p>
          The IPCC&apos;s Sixth Assessment Report (2021) finds that human influence is very likely the main driver of the
          global retreat of glaciers since the 1990s. We mark the cause here as likely, not confirmed, because none of
          our sources attributes the change in these particular glaciers, and part of the retreat since the Little Ice
          Age predates industrial warming.
        </p>
      </CauseLabel>

      <SourcesPanel
        sources={[{ ...sources.glims, period: "Little Ice Age maximum; 4 September 2000" }, sources.boundaries]}
        method="Outlines whose centre falls inside a valley district, from two GLIMS submissions. Areas are computed in UTM zone 43N."
        pipeline={meta.pipeline}
        command="python -m data.pipelines.glaciers"
        retrieved={meta.retrieved}
        downloads={[
          { label: "Outlines (GeoJSON)", file: "glaciers/kashmir.geojson" },
          { label: "By district (CSV)", file: "glaciers/districts.csv" },
          { label: "meta.json", file: "glaciers/meta.json" },
        ]}
      />
    </Article>
  );
}

function Bar({ width, value, style }: { width: number; value: number; style: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`block h-5 min-w-[3px] rounded-e-[4px] ${style}`} style={{ width: `${width}%` }} />
      <span className="text-sm font-semibold tabular-nums">{num(value, 1)}</span>
    </div>
  );
}
