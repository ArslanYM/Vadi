import type { Metadata } from "next";
import Link from "next/link";
import { Article, Paragraphs, Section } from "@/components/Article";
import { CauseLabel } from "@/components/CauseLabel";
import { LossChart } from "@/components/LossChart";
import { SourcesPanel } from "@/components/SourcesPanel";
import { localeInfo, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { loadForest } from "@/lib/data";
import { fill, formatNumber } from "@/lib/format";
import { ogSize } from "@/lib/og-size";
import { site } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

/** Every number on this page comes from public/data/forest-loss/, never from the text files. */
function facts(locale: Locale) {
  const t = getMessages(locale);
  const { meta, years } = loadForest(site.region);
  const peak = years.find((entry) => entry.year === meta.peak_year)!;
  const values = {
    total: formatNumber(meta.total_loss_ha, locale, 1),
    pct: formatNumber(meta.total_loss_pct_of_2000_forest, locale, 2),
    forest: formatNumber(meta.forest_2000_ha, locale),
    share: formatNumber((100 * meta.forest_2000_ha) / meta.district_area_ha, locale),
    start: meta.period.start,
    end: meta.period.end,
    peak: formatNumber(peak.lossHa, locale, 1),
    peakYear: peak.year,
  };
  return { t, meta, years, values };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const { t, values } = facts(locale);
  return {
    title: t.forest.title,
    description: fill(t.forest.lead, values),
    openGraph: { images: [{ url: "/og/forest-loss.png", ...ogSize }] },
  };
}

export default async function ForestLossPage({ params }: Props) {
  const { locale } = (await params) as { locale: Locale };
  const { t, meta, years, values } = facts(locale);
  const rtl = localeInfo[locale].dir === "rtl";

  return (
    <Article title={t.forest.title} lead={fill(t.forest.lead, values)}>
      <figure>
        <figcaption className="mb-3 font-medium">{t.forest.chartTitle}</figcaption>
        <LossChart data={years} rtl={rtl} tooltip={t.forest.tooltipLoss} label={t.forest.chartTitle} />
        <p className="mt-3 text-sm text-muted">{fill(t.forest.chartNote, values)}</p>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer py-2 text-lake underline underline-offset-4">{t.indicator.chartTable}</summary>
          <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-line">
            <table className="w-full text-start">
              <thead className="sticky top-0 bg-paper text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 text-start font-medium">{t.indicator.yearColumn}</th>
                  <th scope="col" className="px-3 py-2 text-end font-medium">{t.indicator.lossColumn}</th>
                  <th scope="col" className="px-3 py-2 text-end font-medium">{t.indicator.cumulativeColumn}</th>
                </tr>
              </thead>
              <tbody className="numeral">
                {years.map((row) => (
                  <tr key={row.year} className="border-t border-line">
                    <th scope="row" className="px-3 py-2 text-start font-normal">{row.year}</th>
                    <td className="px-3 py-2 text-end">{formatNumber(row.lossHa, locale, 2)}</td>
                    <td className="px-3 py-2 text-end">{formatNumber(row.cumulativeHa, locale, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>

      <p className="mt-8">
        <Link
          href={`/${locale}/?l=forest`}
          className="inline-flex min-h-11 items-center rounded-full bg-lake px-5 font-medium text-white hover:bg-lake-deep"
        >
          {t.indicator.seeOnMap}
        </Link>
      </p>

      <div className="mt-12">
        <Section heading={t.indicator.whatItShows}>
          <Paragraphs items={t.forest.shows.map((text) => fill(text, values))} />
        </Section>
        <Section heading={t.indicator.whatItMisses}>
          <Paragraphs items={t.forest.misses} />
        </Section>
      </div>

      <CauseLabel level="notDetermined" t={t.indicator}>
        {t.forest.causeText}
      </CauseLabel>

      <SourcesPanel
        locale={locale}
        t={t.indicator}
        sources={[
          {
            ...t.sources.gfc,
            url: "https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html",
            version: meta.dataset_version,
            period: `${meta.period.start} to ${meta.period.end} (baseline ${meta.baseline_year})`,
          },
          { ...t.sources.boundaries, url: "https://www.geoboundaries.org/" },
        ]}
        method={t.forest.method}
        pipeline={meta.pipeline}
        command="python -m data.pipelines.forest_loss --district Ganderbal"
        downloads={[
          { label: "CSV", href: `/data/forest-loss/${site.region}.annual.csv` },
          { label: "GeoJSON", href: `/data/forest-loss/${site.region}.grid.geojson` },
          { label: "meta.json", href: `/data/forest-loss/${site.region}.meta.json` },
        ]}
      />
    </Article>
  );
}
