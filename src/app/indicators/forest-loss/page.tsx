import type { Metadata } from "next";
import Link from "next/link";
import { Article, Facts, Figure, Section } from "@/components/Article";
import { CauseLabel } from "@/components/CauseLabel";
import { Bars } from "@/components/charts/Bars";
import { RankBars } from "@/components/charts/RankBars";
import { SourcesPanel } from "@/components/SourcesPanel";
import { loadForest } from "@/lib/data";
import { num } from "@/lib/format";
import { asset } from "@/lib/site";
import { sources } from "@/lib/sources";

const { meta, years } = loadForest();
const peak = years.find((entry) => entry.year === meta.peak_year)!;
const lead = `Satellites recorded ${num(meta.total_loss_ha)} hectares of tree cover loss across the Kashmir valley's ten districts between ${meta.period.start} and ${meta.period.end}. That is ${num(meta.total_loss_pct_of_2000_forest, 2)}% of the ${num(meta.forest_2000_ha)} hectares of forest that stood in 2000.`;

export const metadata: Metadata = {
  title: "Tree cover loss in the Kashmir valley",
  description: lead,
  openGraph: { images: [{ url: asset("/og/forest-loss.png"), width: 1200, height: 630 }] },
};

export default function ForestLossPage() {
  const byLoss = [...meta.districts].sort((a, b) => b.total_loss_ha - a.total_loss_ha);
  const byShare = [...meta.districts].sort((a, b) => b.loss_pct_of_2000_forest - a.loss_pct_of_2000_forest);

  return (
    <Article kicker="Forests" title="Tree cover loss in the Kashmir valley" lead={lead}>
      <Facts
        items={[
          { value: num(meta.total_loss_ha), label: `hectares lost, ${meta.period.start} to ${meta.period.end}` },
          { value: `${num(meta.total_loss_pct_of_2000_forest, 2)}%`, label: "of the forest standing in 2000" },
          { value: String(meta.peak_year), label: `year of largest loss (${num(peak.lossHa)} ha)` },
          { value: byLoss[0].name, label: `district with most loss (${num(byLoss[0].total_loss_ha)} ha)` },
        ]}
      />

      <Figure
        title="Tree cover lost each year in the valley, in hectares"
        note={`Most recorded loss happened between 2003 and 2012. The detection method changed for years after 2011, so compare early and late years with care.`}
      >
        <Bars
          data={years.map((year) => ({ label: String(year.year), value: year.lossHa }))}
          unit="ha"
          ariaLabel="Bar chart of tree cover lost each year, 2001 to 2025"
        />
      </Figure>

      <Figure title="Hectares lost per district">
        <RankBars unit="ha" rows={byLoss.map((d) => ({ label: d.name, value: d.total_loss_ha, note: `of ${num(d.forest_2000_ha)} ha forest` }))} />
      </Figure>

      <Figure
        title="Share of each district's year-2000 forest that was lost"
        note={`${byShare[0].name} lost the largest share. A small district with little forest can rank high here with few hectares lost.`}
      >
        <RankBars unit="%" digits={2} color="bg-ink" rows={byShare.map((d) => ({ label: d.name, value: d.loss_pct_of_2000_forest }))} />
      </Figure>

      <p className="mt-8">
        <Link href="/?l=forest" className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-medium text-snow hover:bg-lake-deep">
          See it on the map
        </Link>
      </p>

      <div className="mt-14">
        <Section heading="What this shows">
          <p>
            Each year, Landsat satellites photograph every part of the valley at 30 metre detail. Researchers at the
            University of Maryland compare the images and flag each 30 m square where the tree canopy was removed.
          </p>
          <p>
            We count only squares that had at least {meta.canopy_threshold_pct}% canopy cover in 2000, the threshold most
            forest monitoring uses. In the valley that was {num(meta.forest_2000_ha)} hectares, about{" "}
            {num((100 * meta.forest_2000_ha) / meta.area_ha)}% of the land.
          </p>
        </Section>
        <Section heading="What this cannot show">
          <p>
            The method sees a loss only when most of a 30 m square is cleared. Felling single trees, thinning and slow
            die-back usually go unseen, so real loss is likely higher than the figure here. Years with almost no
            recorded loss do not prove that no trees were cut.
          </p>
          <p>
            It does not record regrowth or new planting, so this is not a net change in forest. Steep, shadowed and
            snow-covered slopes are harder for satellites to read. And &quot;tree cover&quot; includes orchards and
            plantations as well as natural forest.
          </p>
        </Section>
      </div>

      <CauseLabel level="Not determined">
        <p>
          This dataset records where canopy disappeared, not why. Fire, logging, avalanches, landslides, road building
          and construction all look alike to it. Vadi will name a cause only when a published study or official record
          supports it.
        </p>
      </CauseLabel>

      <SourcesPanel
        sources={[
          { ...sources.gfc, version: meta.dataset_version, period: `${meta.period.start} to ${meta.period.end} (baseline 2000)` },
          sources.boundaries,
        ]}
        method="30 m pixels with at least 30% canopy in 2000, inside each district boundary, summed by year using each pixel's true ground area."
        pipeline={meta.pipeline}
        command="python -m data.pipelines.forest_loss"
        downloads={[
          { label: "Valley by year (CSV)", file: "forest-loss/kashmir.annual.csv" },
          { label: "Districts by year (CSV)", file: "forest-loss/districts.annual.csv" },
          { label: "Map grid (GeoJSON)", file: "forest-loss/kashmir.grid.geojson" },
          { label: "meta.json", file: "forest-loss/meta.json" },
        ]}
      />
    </Article>
  );
}
