import { ogImage } from "@/lib/og";

// A folder named "glaciers.png" with a route file inside becomes the static file /og/glaciers.png.
export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "Glaciers of the Kashmir valley",
    "Outlines from 2000 and from the Little Ice Age. Source: GLIMS Glacier Database.",
  );
}
