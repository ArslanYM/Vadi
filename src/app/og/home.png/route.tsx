import { ogImage } from "@/lib/og";

// A folder named "home.png" with a route file inside becomes the static file /og/home.png.
export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "How Ganderbal\u2019s forests and glaciers have changed",
    "Open maps of what satellites recorded. Every number links to its source.",
  );
}
