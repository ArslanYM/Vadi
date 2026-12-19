"use client";

import dynamic from "next/dynamic";
import type { MapExplorerProps } from "./MapExplorer";

/**
 * The map needs a browser (WebGL), so it is loaded only on the client.
 * Until it arrives, readers see the page title and a calm placeholder.
 */
const MapExplorer = dynamic(() => import("./MapExplorer").then((module) => module.MapExplorer), {
  ssr: false,
});

export function MapExplorerLoader(props: MapExplorerProps) {
  return <MapExplorer {...props} />;
}
