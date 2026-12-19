import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";

/**
 * Vadi's base map: a night-time relief of land, water, forest and ice, kept
 * dark so the data layers glow on top of it.
 *
 * It is drawn from free, key-less sources:
 *  - vector tiles from OpenFreeMap (OpenStreetMap data, OpenMapTiles schema)
 *  - elevation tiles from the Mapzen/AWS open terrain dataset
 *
 * There is deliberately no "boundary" layer from the base data: Vadi draws no
 * national or state borders, only the outlines of the districts it studies.
 */
export const palette = {
  land: "#101e1a",
  wood: "#1c3a30",
  ice: "#cfe6ee",
  water: "#0b3140",
  road: "#3a5048",
  label: "#c3d2cb",
  halo: "#0a1512",
  night: "#0a1512",
  loss: ["#8a2e14", "#e8552b", "#ffc2a6"], // low to high: brighter means more loss
  ice2000: "#8fd8ff",
  district: "#eef4f0",
  selected: "#f2b632",
} as const;

const terrainTiles = ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"];
const terrainCredit =
  '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain: Mapzen, AWS Open Data</a>';

export function baseStyle(): StyleSpecification {
  const name: ExpressionSpecification = ["coalesce", ["get", "name:en"], ["get", "name"]];
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      base: {
        type: "vector",
        url: "https://tiles.openfreemap.org/planet",
        attribution:
          '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
      // The same elevation tiles twice: MapLibre wants separate sources for shading and for 3D.
      hillshade: { type: "raster-dem", tiles: terrainTiles, encoding: "terrarium", tileSize: 256, maxzoom: 13, attribution: terrainCredit },
      terrain: { type: "raster-dem", tiles: terrainTiles, encoding: "terrarium", tileSize: 256, maxzoom: 12 },
    },
    sky: {
      "sky-color": "#0a1512",
      "horizon-color": "#1f3a33",
      "fog-color": "#0a1512",
      "sky-horizon-blend": 0.6,
      "horizon-fog-blend": 0.7,
      "fog-ground-blend": 0.2,
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": palette.land } },
      {
        id: "wood",
        type: "fill",
        source: "base",
        "source-layer": "landcover",
        filter: ["in", ["get", "class"], ["literal", ["wood", "forest"]]],
        paint: { "fill-color": palette.wood, "fill-opacity": 0.75 },
      },
      {
        id: "ice",
        type: "fill",
        source: "base",
        "source-layer": "landcover",
        filter: ["==", ["get", "class"], "ice"],
        paint: { "fill-color": palette.ice, "fill-opacity": 0.16 },
      },
      {
        id: "hillshade",
        type: "hillshade",
        source: "hillshade",
        paint: {
          "hillshade-exaggeration": 0.55,
          "hillshade-shadow-color": "#030807",
          "hillshade-highlight-color": "#6f8f84",
          "hillshade-accent-color": "#061210",
        },
      },
      { id: "water", type: "fill", source: "base", "source-layer": "water", paint: { "fill-color": palette.water } },
      {
        id: "waterway",
        type: "line",
        source: "base",
        "source-layer": "waterway",
        minzoom: 8,
        paint: { "line-color": "#1c5468", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 14, 2.5] },
      },
      {
        id: "roads",
        type: "line",
        source: "base",
        "source-layer": "transportation",
        minzoom: 8.5,
        filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": palette.road, "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.4, 14, 2.5] },
      },
      {
        id: "water-names",
        type: "symbol",
        source: "base",
        "source-layer": "water_name",
        layout: { "text-field": name, "text-font": ["Noto Sans Italic"], "text-size": 12, "text-max-width": 6 },
        paint: { "text-color": "#7fb6c9", "text-halo-color": palette.halo, "text-halo-width": 1.2 },
      },
      {
        id: "places",
        type: "symbol",
        source: "base",
        "source-layer": "place",
        filter: ["in", ["get", "class"], ["literal", ["city", "town"]]],
        layout: {
          "text-field": name,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["match", ["get", "class"], "city", 13.5, 11.5],
          "text-max-width": 7,
          "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        },
        paint: { "text-color": palette.label, "text-halo-color": palette.halo, "text-halo-width": 1.5, "text-opacity": 0.7 },
      },
    ],
  };
}

/** Hectares lost in a grid square up to the chosen year (0 when the property is absent). */
const lost = (year: number): ExpressionSpecification => ["coalesce", ["get", `c${year}`], 0];

/** Colour of a forest grid cell for the chosen year: one hue, brighter = more loss. */
export function forestColor(year: number): ExpressionSpecification {
  return ["interpolate", ["linear"], lost(year), 0.05, palette.loss[0], 1, palette.loss[1], 4, palette.loss[2]];
}

/** Cells with no loss yet in the chosen year are fully transparent. */
export function forestOpacity(year: number): ExpressionSpecification {
  return ["case", [">", lost(year), 0], 0.95, 0];
}
