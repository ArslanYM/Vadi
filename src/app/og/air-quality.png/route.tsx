import { ogImage } from "@/lib/og";

// A folder named "air-quality.png" with a route file inside becomes the static file /og/air-quality.png.
export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "Air quality in Srinagar",
    "Daily PM2.5 estimates since 2022. Source: Copernicus CAMS.",
  );
}
