import type { MetadataRoute } from "next";
import { asset } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vadi: Kashmir's environment, measured",
    short_name: "Vadi",
    description: "Open maps and charts of forest, glacier, air and climate change in Kashmir, with sources.",
    start_url: asset("/"),
    scope: asset("/"),
    display: "standalone",
    background_color: "#0a1512",
    theme_color: "#0a1512",
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
