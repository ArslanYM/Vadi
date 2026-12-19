import { ogImage } from "@/lib/og";

// A folder named "forest-loss.png" with a route file inside becomes the static file /og/forest-loss.png.
export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "Tree cover loss in the Kashmir valley",
    "Ten districts, 2001 to 2025. Source: Global Forest Change, University of Maryland.",
  );
}
