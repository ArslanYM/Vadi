import type { Metadata } from "next";
import Link from "next/link";
import { Article, Paragraphs, Section } from "@/components/Article";
import { CauseLabel } from "@/components/CauseLabel";
import { SourcesPanel } from "@/components/SourcesPanel";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { loadGlaciers } from "@/lib/data";
import { fill, formatNumber } from "@/lib/format";
import { ogSize } from "@/lib/og-size";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

function facts(locale: Locale) {
  const t = getMessages(locale);
  const { meta } = loadGlaciers(site.region);
  const values = {
    n2000: meta.epochs["2000"].outlines,
    a2000: formatNumber(meta.epochs["2000"].total_area_km2, locale, 1),
    aLia: formatNumber(meta.epochs.lia.total_area_km2, locale),
  };
  return { t, meta, values };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const { t, values } = facts(locale);
  return {
    title: t.glaciers.title,
    description: fill(t.glaciers.lead, values),
    openGraph: { images: [{ url: "/og/glaciers.png", ...ogSize }] },
  };
}

export default async function GlaciersPage({ params }: Props) {
  const { locale } = (await params) as { locale: Locale };
  const { t, meta, values } = facts(locale);
  const lia = meta.epochs.lia.total_area_km2;
  const y2000 = meta.epochs["2000"].total_area_km2;
  const widest = Math.max(lia, y2000);

  // Two values: plain bars with their numbers written on them read better than a chart library.
  const bars = [
    { label: t.glaciers.barLia, value: lia, style: "border border-dashed border-ice bg-ice-pale/70" },
    { label: t.glaciers.bar2000, value: y2000, style: "bg-ice" },
  ];

  return (
    <Article title={t.glaciers.title} lead={fill(t.glaciers.lead, values)}>
      <figure>
        <figcaption className="mb-4 font-medium">{t.glaciers.chartTitle}</figcaption>
        <dl className="space-y-4">
          {bars.map((bar) => (
            <div key={bar.label}>
              <dt className="text-sm text-muted">{bar.label}</dt>
              <dd className="mt-1 flex items-center gap-3">
                <span className={`block h-9 rounded-e-md ${bar.style}`} style={{ width: `${(bar.value / widest) * 82}%` }} />
                <span className="numeral text-2xl font-medium">{formatNumber(bar.value, locale, 1)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </figure>

      <p className="mt-8">
        <Link
          href={`/${locale}/?l=ice2000,iceLia`}
          className="inline-flex min-h-11 items-center rounded-full bg-lake px-5 font-medium text-white hover:bg-lake-deep"
        >
          {t.indicator.seeOnMap}
        </Link>
      </p>

      <div className="mt-12">
        <Section heading={t.indicator.whatItShows}>
          <Paragraphs items={t.glaciers.shows} />
        </Section>
        <Section heading={t.indicator.whatItMisses}>
          <Paragraphs items={t.glaciers.misses} />
        </Section>
      </div>

      <CauseLabel level="likely" t={t.indicator}>
        {t.glaciers.causeText}
      </CauseLabel>

      <SourcesPanel
        locale={locale}
        t={t.indicator}
        sources={[
          { ...t.sources.glims, url: "https://www.glims.org/", period: "Little Ice Age maximum; 4 September 2000" },
          { ...t.sources.boundaries, url: "https://www.geoboundaries.org/" },
        ]}
        method={t.glaciers.method}
        pipeline={meta.pipeline}
        command="python -m data.pipelines.glaciers --district Ganderbal"
        retrieved={meta.retrieved}
        downloads={[
          { label: "GeoJSON", href: `/data/glaciers/${site.region}.geojson` },
          { label: "CSV", href: `/data/glaciers/${site.region}.summary.csv` },
          { label: "meta.json", href: `/data/glaciers/${site.region}.meta.json` },
        ]}
      />
    </Article>
  );
}
