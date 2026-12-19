import { loadForest } from "@/lib/data";
import { ogImage } from "@/lib/og";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const { meta } = loadForest(site.region);
  return ogImage(
    "Tree cover loss in Ganderbal",
    `${meta.total_loss_ha} hectares recorded, ${meta.period.start} to ${meta.period.end}. Source: Global Forest Change, University of Maryland.`,
  );
}
