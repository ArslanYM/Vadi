import { ogImage } from "@/lib/og";

// A folder named "climate.png" with a route file inside becomes the static file /og/climate.png.
export const dynamic = "force-static";

export function GET() {
  return ogImage(
    "Temperature and snow in Srinagar since 1950",
    "Seventy-six years of ERA5 reanalysis. Source: Copernicus Climate Change Service.",
  );
}
