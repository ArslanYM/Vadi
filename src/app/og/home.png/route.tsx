import { ogImage } from "@/lib/og";

// A folder named "home.png" with a route file inside becomes the static file /og/home.png.
export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "Kashmir\u2019s forests, ice, air and climate, measured",
    "Open maps and charts. Every number links to its source.",
  );
}
