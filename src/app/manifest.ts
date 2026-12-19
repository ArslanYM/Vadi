import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vadi: environmental change in Kashmir",
    short_name: "Vadi",
    description: "Open maps of forest and glacier change in Kashmir, with sources.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f4f1",
    theme_color: "#0d5c5e",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
