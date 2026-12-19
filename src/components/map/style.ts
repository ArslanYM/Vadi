import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import type { Locale } from "@/i18n/config";

/**
 * Vadi's base map: land, water, forest, ice and terrain shading.
 *
 * It is drawn from free, key-less sources:
 *  - vector tiles from OpenFreeMap (OpenStreetMap data, OpenMapTiles schema)
 *  - elevation tiles from the Mapzen/AWS open terrain dataset
 *
 * There is deliberately no "boundary" layer: Vadi draws no national or
 * state borders, only the outline of the district being studied.
 */
export const palette = {
  land: "#e9eee9",
  wood: "#bfd3bb",
  ice: "#ffffff",
  water: "#a8c8d4",
  road: "#b9ad9c",
  ink: "#13241e",
  paper: "#f1f4f1",
  chinar: ["#f0b9a3", "#d2643f", "#8f2610"],
  ice2000: "#2f7fb8",
  iceLia: "#a9d0ec",
} as const;

export function baseStyle(locale: Locale): StyleSpecification {
  const name: ExpressionSpecification = ["coalesce", ["get", `name:${locale}`], ["get", "name:en"], ["get", "name"]];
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
      terrain: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 13,
        attribution: '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain: Mapzen, AWS Open Data</a>',
      },
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": palette.land } },
      {
        id: "wood",
        type: "fill",
        source: "base",
        "source-layer": "landcover",
        filter: ["in", ["get", "class"], ["literal", ["wood", "forest"]]],
        paint: { "fill-color": palette.wood, "fill-opacity": 0.7 },
      },
      {
        id: "ice",
        type: "fill",
        source: "base",
        "source-layer": "landcover",
        filter: ["==", ["get", "class"], "ice"],
        paint: { "fill-color": palette.ice, "fill-opacity": 0.85 },
      },
      {
        id: "hillshade",
        type: "hillshade",
        source: "terrain",
        paint: {
          "hillshade-exaggeration": 0.28,
          "hillshade-shadow-color": "#4a5f56",
          "hillshade-highlight-color": "#ffffff",
          "hillshade-accent-color": "#7d8f87",
        },
      },
      { id: "water", type: "fill", source: "base", "source-layer": "water", paint: { "fill-color": palette.water } },
      {
        id: "waterway",
        type: "line",
        source: "base",
        "source-layer": "waterway",
        minzoom: 9,
        paint: { "line-color": palette.water, "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.6, 14, 2.5] },
      },
      {
        id: "roads",
        type: "line",
        source: "base",
        "source-layer": "transportation",
        minzoom: 8,
        filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary"]]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": palette.road,
          "line-opacity": 0.8,
          "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 14, 3],
        },
      },
      {
        id: "water-names",
        type: "symbol",
        source: "base",
        "source-layer": "water_name",
        layout: { "text-field": name, "text-font": ["Noto Sans Italic"], "text-size": 12, "text-max-width": 6 },
        paint: { "text-color": "#3f7183", "text-halo-color": "#ffffff", "text-halo-width": 1.2 },
      },
      {
        id: "places",
        type: "symbol",
        source: "base",
        "source-layer": "place",
        filter: ["in", ["get", "class"], ["literal", ["city", "town", "village"]]],
        layout: {
          "text-field": name,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["match", ["get", "class"], "city", 15, "town", 13, 11.5],
          "text-max-width": 7,
          "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        },
        paint: { "text-color": palette.ink, "text-halo-color": "#ffffff", "text-halo-width": 1.4, "text-opacity": 0.85 },
      },
    ],
  };
}

/** Colour of a forest grid cell for the chosen year: one hue, light to dark. */
export function forestColor(year: number): ExpressionSpecification {
  return [
    "interpolate",
    ["linear"],
    ["get", `c${year}`],
    0.1, palette.chinar[0],
    1, palette.chinar[1],
    3, palette.chinar[2],
  ];
}

/** Cells with no loss yet in the chosen year are fully transparent. */
export function forestOpacity(year: number): ExpressionSpecification {
  return ["case", [">", ["get", `c${year}`], 0], 0.92, 0];
}
