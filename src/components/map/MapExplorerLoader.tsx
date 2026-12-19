"use client";

import dynamic from "next/dynamic";
import type { MapExplorerProps } from "./MapExplorer";

/**
 * The map needs a browser (WebGL), so it is loaded only on the client.
 * The dark block below keeps the page from jumping while it arrives.
 */
const MapExplorer = dynamic(() => import("./MapExplorer").then((module) => module.MapExplorer), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-var(--header-height))] min-h-[680px] bg-night" />,
});

export function MapExplorerLoader(props: MapExplorerProps) {
  return <MapExplorer {...props} />;
}
