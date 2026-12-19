"use client";

import {
  AttributionControl,
  Map as MapLibreMap,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type MapGeoJSONFeature,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DistrictForest, DistrictGlaciers, ForestYear } from "@/lib/data";
import { num } from "@/lib/format";
import { asset } from "@/lib/site";
import { parseMapState, serializeMapState, type LayerId } from "@/lib/url-state";
import { baseStyle, forestColor, forestOpacity, palette } from "./style";
import { TimeScrubber } from "./TimeScrubber";

export type MapExplorerProps = {
  years: ForestYear[]; // whole valley
  byDistrict: Record<string, ForestYear[]>;
  districts: DistrictForest[];
  glaciers: DistrictGlaciers[];
  valley: { forest2000Ha: number; glaciers2000: number; glacierKm2: number };
};

type Outline = FeatureCollection<Polygon | MultiPolygon, DistrictForest>;

/** Which MapLibre layers belong to each switch in the panel. */
const mapLayers: Record<LayerId, string[]> = {
  forest: ["forest-fill"],
  ice2000: ["ice2000-fill", "ice2000-line"],
  iceLia: ["lia-fill", "lia-line"],
};

const layerRows: { id: LayerId; name: string; hint: string; swatch: string }[] = [
  { id: "forest", name: "Tree cover loss", hint: "500 m squares; brighter means more lost", swatch: "bg-ember" },
  { id: "ice2000", name: "Glaciers in 2000", hint: "Satellite images, 4 September 2000", swatch: "bg-ice-glow" },
  {
    id: "iceLia",
    name: "Glaciers at their Little Ice Age peak",
    hint: "Reconstructed from moraines, centuries ago",
    swatch: "border border-dashed border-ice-glow bg-ice-glow/25",
  },
];

const VIEW_3D = { pitch: 52, bearing: -18 };

const ringsOf = (feature: Feature<Polygon | MultiPolygon>): Position[][] =>
  feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates[0]]
    : feature.geometry.coordinates.map((polygon) => polygon[0]);

/**
 * Camera position that fits the given districts into the part of the map not
 * covered by the panel and the time slider. Worked out by hand because the
 * built-in fitting is far too cautious on a tilted 3D view.
 */
function frame(features: Feature<Polygon | MultiPolygon>[], map: MapLibreMap, padding: Padding) {
  const points = features.flatMap(ringsOf).flat();
  const lngs = points.map((point) => point[0]);
  const lats = points.map((point) => point[1]);
  const [west, east, south, north] = [Math.min(...lngs), Math.max(...lngs), Math.min(...lats), Math.max(...lats)];
  const middle = (south + north) / 2;
  const size = map.getContainer().getBoundingClientRect();
  const width = Math.max(size.width - padding.left - padding.right, 160);
  const height = Math.max(size.height - padding.top - padding.bottom, 160);
  // At zoom z the world is 512 * 2^z pixels wide.
  const zoomForWidth = Math.log2((width * 360) / ((east - west) * 512));
  const zoomForHeight = Math.log2((height * 360 * Math.cos((middle * Math.PI) / 180)) / ((north - south) * 512));
  return {
    center: [(west + east) / 2, middle] as [number, number],
    // A tilted view squashes north-south distances, so there is room to come about 0.4 closer.
    zoom: Math.min(zoomForWidth, zoomForHeight + (map.getPitch() > 30 ? 0.4 : 0), 11.5) - 0.1,
    padding,
  };
}

type Padding = { top: number; bottom: number; left: number; right: number };

/** A polygon covering the world with the valley cut out, used to dim everything else. */
function outsideOf(outline: Outline): Feature<Polygon> {
  const world: Position[] = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [world, ...outline.features.flatMap(ringsOf)] },
  };
}

export function MapExplorer({ years, byDistrict, districts, glaciers, valley }: MapExplorerProps) {
  const range = { start: years[0].year, end: years[years.length - 1].year };

  // This component only ever renders in the browser (see MapExplorerLoader),
  // so reading the URL for the starting state is safe.
  const [state, setState] = useState(() => {
    const parsed = parseMapState(window.location.search, range);
    const known = districts.some((district) => district.slug === parsed.district);
    return { ...parsed, district: known ? parsed.district : null };
  });
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [is3d, setIs3d] = useState(true);
  const [copied, setCopied] = useState(false);

  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const outlineRef = useRef<Outline | null>(null);
  const yearRef = useRef(state.year);
  const paddingRef = useRef({ top: 40, bottom: 150, left: 40, right: 40 });

  const setYear = useCallback((year: number) => setState((current) => ({ ...current, year })), []);
  const setDistrict = useCallback(
    (district: string | null) => setState((current) => ({ ...current, district })),
    [],
  );

  function toggleLayer(id: LayerId) {
    setState((current) => ({
      ...current,
      layers: current.layers.includes(id) ? current.layers.filter((layer) => layer !== id) : [...current.layers, id],
    }));
  }

  // 1. Create the map once.
  useEffect(() => {
    if (!container.current) return;
    setWorkerUrl(asset("/vendor/maplibre-gl-worker.mjs"));

    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Checked now, because MapLibre writes its own "#map=..." into the address soon after starting.
    const linkHasPosition = window.location.hash.includes("map=");
    paddingRef.current = wide
      ? { top: 48, bottom: 160, left: 460, right: 56 }
      : { top: 16, bottom: 110, left: 16, right: 16 };

    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: container.current,
        style: baseStyle(),
        center: [74.75, 34.1],
        zoom: wide ? 7.2 : 6.6,
        minZoom: 5.5,
        maxZoom: 15,
        maxPitch: 70,
        ...VIEW_3D,
        hash: "map",
        attributionControl: false,
        cooperativeGestures: !wide, // on phones, one finger scrolls the page, two move the map
      });
    } catch {
      queueMicrotask(() => setStatus("error"));
      return;
    }
    mapRef.current = map;
    map.addControl(new NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new AttributionControl({ compact: true }), "bottom-right");

    // "style.load" fires as soon as the style is parsed, without waiting for every tile,
    // so the data appears quickly even on a slow connection.
    map.once("style.load", async () => {
      let outline: Outline;
      try {
        outline = await (await fetch(asset("/data/regions/kashmir-districts.geojson"))).json();
      } catch {
        setStatus("error");
        return;
      }
      outlineRef.current = outline;

      map.setTerrain({ source: "terrain", exaggeration: 1.5 });
      map.addSource("outside", { type: "geojson", data: outsideOf(outline) });
      map.addSource("districts", { type: "geojson", data: outline });
      map.addSource("forest", { type: "geojson", data: asset("/data/forest-loss/kashmir.grid.geojson") });
      map.addSource("glaciers", { type: "geojson", data: asset("/data/glaciers/kashmir.geojson") });

      // Data layers go under the place names so labels stay readable.
      const below = "water-names";
      const lia = ["==", ["get", "epoch"], "lia"] as ["==", ["get", string], string];
      const y2000 = ["==", ["get", "epoch"], "2000"] as ["==", ["get", string], string];
      map.addLayer({ id: "outside", type: "fill", source: "outside", paint: { "fill-color": palette.night, "fill-opacity": 0.55 } }, below);
      // Invisible, but lets a click anywhere inside a district select it.
      map.addLayer({ id: "district-hit", type: "fill", source: "districts", paint: { "fill-opacity": 0 } }, below);
      map.addLayer({ id: "lia-fill", type: "fill", source: "glaciers", filter: lia, paint: { "fill-color": palette.ice2000, "fill-opacity": 0.22 } }, below);
      map.addLayer({ id: "lia-line", type: "line", source: "glaciers", filter: lia, paint: { "line-color": palette.ice2000, "line-width": 1, "line-dasharray": [2, 2] } }, below);
      map.addLayer({ id: "ice2000-fill", type: "fill", source: "glaciers", filter: y2000, paint: { "fill-color": palette.ice2000, "fill-opacity": 0.9 } }, below);
      map.addLayer({ id: "ice2000-line", type: "line", source: "glaciers", filter: y2000, paint: { "line-color": "#ffffff", "line-width": 0.6, "line-opacity": 0.7 } }, below);
      map.addLayer(
        {
          id: "forest-fill",
          type: "fill",
          source: "forest",
          paint: { "fill-color": forestColor(yearRef.current), "fill-opacity": forestOpacity(yearRef.current), "fill-antialias": false },
        },
        below,
      );
      map.addLayer(
        { id: "district-line", type: "line", source: "districts", paint: { "line-color": palette.district, "line-width": 0.9, "line-opacity": 0.4 } },
        below,
      );
      map.addLayer(
        {
          id: "district-selected",
          type: "line",
          source: "districts",
          filter: ["==", ["get", "slug"], ""],
          paint: { "line-color": palette.selected, "line-width": 2.5 },
        },
        below,
      );
      map.addLayer({
        id: "district-names",
        type: "symbol",
        source: "districts",
        maxzoom: 9.5,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Noto Sans Bold"],
          "text-size": 11.5,
          "text-letter-spacing": 0.08,
          "text-transform": "uppercase",
        },
        paint: { "text-color": "#eef4f0", "text-halo-color": palette.halo, "text-halo-width": 1.6, "text-opacity": 0.85 },
      });

      // The one orchestrated moment: glide in from above to the framed valley.
      if (!linkHasPosition) {
        map.jumpTo(VIEW_3D);
        map.easeTo({ ...frame(outline.features, map, paddingRef.current), ...VIEW_3D, duration: calm ? 0 : 2600 });
      }
      setStatus("ready");
    });

    // Click a square or a glacier to read its numbers; click elsewhere in a district to select it.
    const dataLayers = ["ice2000-fill", "lia-fill", "forest-fill"];
    map.on("click", (event) => {
      if (!map.getLayer("district-hit")) return;
      const feature = map
        .queryRenderedFeatures(event.point, { layers: dataLayers })
        .find((hit) => hit.layer.id !== "forest-fill" || Number(hit.properties[`c${yearRef.current}`] ?? 0) > 0);
      if (feature) {
        new Popup({ maxWidth: "270px" }).setLngLat(event.lngLat).setDOMContent(popupContent(feature)).addTo(map);
        return;
      }
      const district = map.queryRenderedFeatures(event.point, { layers: ["district-hit"] })[0];
      if (district) setDistrict(String(district.properties.slug));
    });
    map.on("mousemove", (event) => {
      if (!map.getLayer("district-hit")) return;
      const hit = map.queryRenderedFeatures(event.point, { layers: [...dataLayers, "district-hit"] }).length > 0;
      map.getCanvas().style.cursor = hit ? "pointer" : "";
    });

    function popupContent(feature: MapGeoJSONFeature): HTMLElement {
      const year = yearRef.current;
      const props = feature.properties;
      const lines: string[] =
        feature.layer.id === "forest-fill"
          ? [
              `${num(Number(props[`c${year}`]), 2)} ha of tree cover lost here`,
              `2001 to ${year}. This square held ${num(Number(props.f), 1)} ha of forest in 2000.`,
            ]
          : [
              typeof props.name === "string" && props.name !== "null" ? props.name : "Unnamed glacier",
              feature.layer.id === "ice2000-fill" ? "Outline in September 2000" : "Outline at the Little Ice Age peak",
              `${num(Number(props.area_km2), 2)} km² · ${props.district} · GLIMS ${props.glims_id}`,
            ];
      const box = document.createElement("div");
      lines.forEach((line, index) => {
        const p = document.createElement("p");
        p.textContent = line;
        if (index === 0) p.style.fontWeight = "600";
        else p.style.color = "#a9bbb4";
        box.append(p);
      });
      return box;
    }

    return () => {
      mapRef.current = null;
      map.remove();
    };
    // The map is created once; year, layers and district are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Whenever the year or the switches change, restyle the map and update the link.
  useEffect(() => {
    yearRef.current = state.year;
    const map = mapRef.current;
    if (map && status === "ready") {
      map.setPaintProperty("forest-fill", "fill-color", forestColor(state.year));
      map.setPaintProperty("forest-fill", "fill-opacity", forestOpacity(state.year));
      for (const [id, layers] of Object.entries(mapLayers)) {
        const visibility = state.layers.includes(id as LayerId) ? "visible" : "none";
        for (const layer of layers) map.setLayoutProperty(layer, "visibility", visibility);
      }
      map.setFilter("district-selected", ["==", ["get", "slug"], state.district ?? ""]);
    }
    const url = `${window.location.pathname}?${serializeMapState(state)}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", url);
  }, [state, status]);

  // 3. When a district is picked (or cleared), fly the camera to it.
  const firstFlight = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    const outline = outlineRef.current;
    if (!map || !outline || status !== "ready") return;
    // On first load keep the opening view, unless the link names a district.
    if (firstFlight.current) {
      firstFlight.current = false;
      if (!state.district) return;
    }
    const features = state.district
      ? outline.features.filter((feature) => feature.properties.slug === state.district)
      : outline.features;
    map.easeTo({ ...frame(features, map, paddingRef.current), duration: 1400 });
  }, [state.district, status]);

  function toggle3d() {
    const map = mapRef.current;
    if (!map) return;
    const next = !is3d;
    setIs3d(next);
    map.easeTo(next ? { ...VIEW_3D, duration: 900 } : { pitch: 0, bearing: 0, duration: 900 });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard can be blocked; the address bar always holds the same link.
    }
  }

  // Numbers for the panel: the chosen district, or the whole valley.
  const selected = districts.find((district) => district.slug === state.district) ?? null;
  const series = selected ? byDistrict[selected.name] : years;
  const current = series.find((entry) => entry.year === state.year) ?? series[series.length - 1];
  const forest2000 = selected ? selected.forest_2000_ha : valley.forest2000Ha;
  const ice = selected ? glaciers.find((row) => row.district === selected.name) : null;
  const glacierLine = selected
    ? ice
      ? `${num(ice.count2000)} glaciers covering ${num(ice.y2000, 1)} km² in 2000`
      : "No glaciers mapped in this district"
    : `${num(valley.glaciers2000)} glaciers covering ${num(valley.glacierKm2, 1)} km² in 2000`;

  return (
    <div className="bg-night text-snow lg:relative lg:h-[calc(100dvh-var(--header-height))] lg:min-h-[680px]">
      {/* Phones: say what this is before showing the map. On wide screens the panel does it. */}
      <div className="px-5 pt-7 pb-5 sm:px-8 lg:hidden">
        <h1 className="font-display text-[2.4rem] leading-[1.02] tracking-[-0.01em] text-balance">
          Kashmir&apos;s forests and ice, seen from space
        </h1>
        <p className="mt-3 text-[0.97rem] text-mist">
          Twenty-five years of satellite records for the valley&apos;s ten districts. Every number links to its source.
        </p>
      </div>

      {/* The map, with the time slider laid over its lower edge. */}
      <div className="relative h-[66dvh] min-h-[420px] bg-night-2 lg:absolute lg:inset-0 lg:h-auto">
        {/* MapLibre sets "position: relative" on its container, so the sizing lives on a wrapper. */}
        <div className="absolute inset-0">
          <div ref={container} role="region" aria-label="Map of the Kashmir valley" className="h-full w-full" />
        </div>
        {status !== "ready" && (
          <p role="status" className="glass absolute inset-x-4 top-1/2 mx-auto w-fit max-w-sm -translate-y-1/2 rounded-xl px-4 py-3 text-center text-sm text-mist">
            {status === "error"
              ? "The map could not load. Check your connection and reload. The charts below do not need the map."
              : "Loading the map…"}
          </p>
        )}
        <button
          type="button"
          onClick={toggle3d}
          aria-pressed={is3d}
          className="glass absolute end-2.5 top-[7.6rem] z-10 grid h-[38px] w-[38px] place-items-center rounded-xl text-xs font-semibold text-snow hover:bg-night-3"
          title={is3d ? "Switch to flat map" : "Switch to 3D terrain"}
        >
          {is3d ? "2D" : "3D"}
        </button>
        <div className="absolute inset-x-2 bottom-9 z-10 sm:inset-x-4 lg:start-[28.5rem] lg:end-6 lg:bottom-8 lg:mx-auto lg:max-w-3xl">
          <TimeScrubber years={series} value={state.year} onChange={setYear} />
        </div>
      </div>

      {/* The panel: what you are looking at, in words and numbers. */}
      <section
        aria-label="Map controls and summary"
        className="z-10 px-5 py-7 sm:px-8 lg:glass lg:absolute lg:start-5 lg:top-5 lg:max-h-[calc(100%-2.5rem)] lg:w-[26rem] lg:overflow-y-auto lg:rounded-3xl lg:p-7"
      >
        <h1 className="hidden font-display text-[2.55rem] leading-[1.02] tracking-[-0.01em] text-balance lg:block">
          Kashmir&apos;s forests and ice, seen from space
        </h1>
        <p className="mt-3 hidden text-[0.95rem] text-mist lg:block">
          Twenty-five years of satellite records for the valley&apos;s ten districts. Every number links to its source.
        </p>

        <label className="block lg:mt-6">
          <span className="text-sm font-medium text-mist">Showing</span>
          <span className="relative mt-1.5 block">
            <select
              value={state.district ?? ""}
              onChange={(event) => setDistrict(event.target.value || null)}
              className="min-h-12 w-full appearance-none rounded-xl border border-white/15 bg-white/5 ps-4 pe-10 text-base font-medium text-snow hover:bg-white/10"
            >
              <option value="" className="text-ink">Whole Kashmir valley</option>
              {districts.map((district) => (
                <option key={district.slug} value={district.slug} className="text-ink">
                  {district.name} district
                </option>
              ))}
            </select>
            <svg aria-hidden viewBox="0 0 12 8" className="pointer-events-none absolute end-4 top-1/2 w-3 -translate-y-1/2 fill-none stroke-current stroke-2">
              <path d="M1 1.5 6 6.5 11 1.5" />
            </svg>
          </span>
        </label>

        <div className="mt-6" aria-live="polite" aria-atomic="true">
          <p className="flex items-baseline gap-2.5">
            <span className="figure text-[4.2rem] text-ember">{num(current.cumulativeHa, current.cumulativeHa < 100 ? 1 : 0)}</span>
            <span className="text-lg text-mist">hectares</span>
          </p>
          <p className="mt-2 font-medium">of tree cover lost, 2001 to {state.year}</p>
          <p className="mt-1 text-sm text-mist">
            {num((100 * current.cumulativeHa) / forest2000, 2)}% of the {num(forest2000)} ha of forest standing in 2000.
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-mist">
            <span className="size-2.5 shrink-0 rounded-full bg-ice-glow" />
            {glacierLine}
          </p>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium text-mist">Layers</legend>
          <ul className="mt-1.5 divide-y divide-white/10 border-y border-white/10">
            {layerRows.map((row) => (
              <li key={row.id}>
                <label className="flex cursor-pointer items-center gap-3 py-2.5">
                  <span className={`size-3.5 shrink-0 rounded-[4px] ${row.swatch}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.95rem] font-medium">{row.name}</span>
                    <span className="block text-[0.8rem] text-mist">{row.hint}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={state.layers.includes(row.id)}
                    onChange={() => toggleLayer(row.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="relative h-6 w-10 shrink-0 rounded-full bg-white/15 transition-colors peer-checked:bg-lake peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-saffron after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
                  />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link href="/indicators/forest-loss/" className="font-medium text-snow underline decoration-ember decoration-2 underline-offset-4 hover:decoration-snow">
            Forest evidence
          </Link>
          <Link href="/indicators/glaciers/" className="font-medium text-snow underline decoration-ice-glow decoration-2 underline-offset-4 hover:decoration-snow">
            Glacier evidence
          </Link>
          <button type="button" onClick={copyLink} className="min-h-11 text-mist underline-offset-4 hover:text-snow hover:underline">
            <span aria-live="polite">{copied ? "Link copied" : "Copy link to this view"}</span>
          </button>
        </div>
        <p className="mt-3 text-xs text-mist/80">
          Tap a district to focus on it. Only district outlines are drawn: Vadi shows no national or state borders.
        </p>
      </section>
    </div>
  );
}
