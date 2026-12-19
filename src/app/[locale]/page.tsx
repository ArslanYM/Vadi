import { MapExplorerLoader } from "@/components/map/MapExplorerLoader";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { loadForest } from "@/lib/data";
import { site } from "@/lib/site";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const t = getMessages(locale);
  // Read at build time, so the numbers are in the HTML before any JavaScript runs.
  const forest = loadForest(site.region);

  return (
    <MapExplorerLoader
      locale={locale}
      t={t.home}
      region={site.region}
      years={forest.years}
      forest2000Ha={forest.meta.forest_2000_ha}
    />
  );
}
