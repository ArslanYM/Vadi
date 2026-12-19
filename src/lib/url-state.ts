/**
 * The map's state lives in the URL so that any view can be shared as a link:
 *   /en/?y=2012&l=forest,ice2000
 * (Map position is added by MapLibre itself as "#map=zoom/lat/lng".)
 */
export const layerIds = ["forest", "ice2000", "iceLia"] as const;
export type LayerId = (typeof layerIds)[number];

export type MapState = { year: number; layers: LayerId[] };

export function parseMapState(
  search: string,
  range: { start: number; end: number },
  fallbackLayers: LayerId[] = ["forest", "ice2000"],
): MapState {
  const params = new URLSearchParams(search);

  const rawYear = Number(params.get("y"));
  const year =
    Number.isInteger(rawYear) && rawYear >= range.start && rawYear <= range.end
      ? rawYear
      : range.end;

  const rawLayers = params.get("l");
  const layers =
    rawLayers === null
      ? fallbackLayers
      : layerIds.filter((id) => rawLayers.split(",").includes(id));

  return { year, layers };
}

export function serializeMapState(state: MapState): string {
  const params = new URLSearchParams();
  params.set("y", String(state.year));
  params.set("l", layerIds.filter((id) => state.layers.includes(id)).join(","));
  // Commas are safe in a query string; keeping them unescaped keeps links readable.
  return params.toString().replace(/%2C/g, ",");
}
