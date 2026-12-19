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
import { localeInfo, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import type { ForestYear } from "@/lib/data";
import { fill, formatNumber } from "@/lib/format";
import { parseMapState, serializeMapState, type LayerId } from "@/lib/url-state";
import { baseStyle, forestColor, forestOpacity, palette } from "./style";
import { TimeScrubber } from "./TimeScrubber";

export type MapExplorerProps = {
  locale: Locale;
  t: Messages["home"];
  region: string;
  years: ForestYear[];
  forest2000Ha: number;
};

/** Which MapLibre layers belong to each switch in the panel. */
const mapLayers: Record<LayerId, string[]> = {
  forest: ["forest-fill"],
  ice2000: ["ice2000-fill", "ice2000-line"],
  iceLia: ["lia-fill", "lia-line"],
};

/** A polygon covering the world with the district cut out, used to dim everything else. */
function outsideOf(region: FeatureCollection<Polygon | MultiPolygon>): Feature<Polygon> {
  const holes: Position[][] = region.features.flatMap((feature) =>
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates[0]]
      : feature.geometry.coordinates.map((polygon) => polygon[0]),
  );
  const world: Position[] = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [world, ...holes] } };
}

function boundsOf(region: FeatureCollection<Polygon | MultiPolygon>): [number, number, number, number] {
  const points = region.features.flatMap((feature) =>
    feature.geometry.type === "Polygon" ? feature.geometry.coordinates.flat() : feature.geometry.coordinates.flat(2),
  );
  const lngs = points.map((point) => point[0]);
  const lats = points.map((point) => point[1]);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

export function MapExplorer({ locale, t, region, years, forest2000Ha }: MapExplorerProps) {
  const range = { start: years[0].year, end: years[years.length - 1].year };
  const rtl = localeInfo[locale].dir === "rtl";

  // This component only ever renders in the browser (see MapExplorerLoader),
  // so reading the URL for the starting state is safe.
  const [state, setState] = useState(() => parseMapState(window.location.search, range));
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [copied, setCopied] = useState(false);

  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const yearRef = useRef(state.year);

  const setYear = useCallback((year: number) => setState((current) => ({ ...current, year })), []);

  function toggleLayer(id: LayerId) {
    setState((current) => ({
      ...current,
      layers: current.layers.includes(id) ? current.layers.filter((layer) => layer !== id) : [...current.layers, id],
    }));
  }

  // 1. Create the map once.
  useEffect(() => {
    if (!container.current) return;
    setWorkerUrl("/vendor/maplibre-gl-worker.mjs");

    const wide = window.matchMedia("(min-width: 1024px)").matches;
    // Checked now, because MapLibre writes its own "#map=..." into the address soon after starting.
    const linkHasPosition = window.location.hash.includes("map=");
    const sidePanel = wide ? 440 : 16;
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: container.current,
        style: baseStyle(locale),
        center: [75.07, 34.27],
        zoom: 8.5,
        minZoom: 6,
        maxZoom: 15,
        hash: "map",
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        cooperativeGestures: !wide, // on phones, one finger scrolls the page, two move the map
      });
    } catch {
      queueMicrotask(() => setStatus("error"));
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new NavigationControl({ showCompass: false }), rtl ? "top-left" : "top-right");
    map.addControl(new AttributionControl({ compact: true }), rtl ? "bottom-left" : "bottom-right");

    // "style.load" fires as soon as the style is parsed, without waiting for every tile,
    // so the data appears quickly even on a slow connection.
    map.once("style.load", async () => {
      let outline: FeatureCollection<Polygon | MultiPolygon>;
      try {
        outline = await (await fetch(`/data/regions/${region}.geojson`)).json();
      } catch {
        setStatus("error");
        return;
      }

      map.addSource("outside", { type: "geojson", data: outsideOf(outline) });
      map.addSource("region", { type: "geojson", data: outline });
      map.addSource("forest", { type: "geojson", data: `/data/forest-loss/${region}.grid.geojson` });
      map.addSource("glaciers", { type: "geojson", data: `/data/glaciers/${region}.geojson` });

      // Data layers go under the place names so labels stay readable.
      const below = "water-names";
      map.addLayer(
        { id: "outside", type: "fill", source: "outside", paint: { "fill-color": palette.paper, "fill-opacity": 0.62 } },
        below,
      );
      map.addLayer(
        {
          id: "lia-fill",
          type: "fill",
          source: "glaciers",
          filter: ["==", ["get", "epoch"], "lia"],
          paint: { "fill-color": palette.iceLia, "fill-opacity": 0.55 },
        },
        below,
      );
      map.addLayer(
        {
          id: "lia-line",
          type: "line",
          source: "glaciers",
          filter: ["==", ["get", "epoch"], "lia"],
          paint: { "line-color": palette.ice2000, "line-width": 1.2, "line-dasharray": [2, 2] },
        },
        below,
      );
      map.addLayer(
        {
          id: "ice2000-fill",
          type: "fill",
          source: "glaciers",
          filter: ["==", ["get", "epoch"], "2000"],
          paint: { "fill-color": palette.ice2000, "fill-opacity": 0.85 },
        },
        below,
      );
      map.addLayer(
        {
          id: "ice2000-line",
          type: "line",
          source: "glaciers",
          filter: ["==", ["get", "epoch"], "2000"],
          paint: { "line-color": "#ffffff", "line-width": 0.8 },
        },
        below,
      );
      map.addLayer(
        {
          id: "forest-fill",
          type: "fill",
          source: "forest",
          paint: {
            "fill-color": forestColor(yearRef.current),
            "fill-opacity": forestOpacity(yearRef.current),
            "fill-antialias": false,
          },
        },
        below,
      );
      map.addLayer(
        {
          id: "region-line",
          type: "line",
          source: "region",
          paint: { "line-color": palette.ink, "line-width": 1.6, "line-opacity": 0.85 },
        },
        below,
      );

      // Start framed on the district, unless the link already carries a map position.
      if (!linkHasPosition) {
        const [west, south, east, north] = boundsOf(outline);
        map.fitBounds(
          [[west, south], [east, north]],
          {
            padding: {
              top: wide ? 40 : 16,
              bottom: wide ? 150 : 110,
              left: rtl ? (wide ? 48 : 16) : sidePanel,
              right: rtl ? sidePanel : wide ? 48 : 16,
            },
            animate: false,
          },
        );
      }
      setStatus("ready");
    });

    // Click a square or a glacier to read its numbers.
    const clickable = ["ice2000-fill", "lia-fill", "forest-fill"];
    map.on("click", (event) => {
      const layers = clickable.filter((id) => map.getLayer(id));
      const feature = map
        .queryRenderedFeatures(event.point, { layers })
        .find((hit) => hit.layer.id !== "forest-fill" || Number(hit.properties[`c${yearRef.current}`]) > 0);
      if (!feature) return;
      new Popup({ maxWidth: "260px" }).setLngLat(event.lngLat).setDOMContent(popupContent(feature)).addTo(map);
    });
    map.on("mousemove", (event) => {
      const layers = clickable.filter((id) => map.getLayer(id));
      const hit = layers.length > 0 && map.queryRenderedFeatures(event.point, { layers }).length > 0;
      map.getCanvas().style.cursor = hit ? "pointer" : "";
    });

    function popupContent(feature: MapGeoJSONFeature): HTMLElement {
      const year = yearRef.current;
      const props = feature.properties;
      const lines: string[] =
        feature.layer.id === "forest-fill"
          ? [
              fill(t.popupCell, { ha: formatNumber(Number(props[`c${year}`]), locale, 2), year }),
              fill(t.popupCellContext, { forest: formatNumber(Number(props.forest2000_ha), locale, 1) }),
            ]
          : [
              typeof props.name === "string" && props.name !== "null" ? props.name : t.unnamed,
              feature.layer.id === "ice2000-fill" ? t.popupIce2000 : t.popupIceLia,
              `${fill(t.popupArea, { area: formatNumber(Number(props.area_km2), locale, 2) })} · GLIMS ${props.glims_id}`,
            ];
      const box = document.createElement("div");
      box.dir = rtl ? "rtl" : "ltr";
      lines.forEach((line, index) => {
        const p = document.createElement("p");
        p.textContent = line;
        if (index === 0) p.style.fontWeight = "600";
        else p.style.color = "#51605a";
        box.append(p);
      });
      return box;
    }

    return () => {
      mapRef.current = null;
      map.remove();
    };
    // The map is created once; year and layers are applied by the effect below.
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
    }
    const url = `${window.location.pathname}?${serializeMapState(state)}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", url);
  }, [state, status]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard can be blocked; the address bar always holds the same link.
    }
  }

  const current = years.find((entry) => entry.year === state.year) ?? years[years.length - 1];
  const layerRows: { id: LayerId; name: string; hint: string; swatch: React.ReactNode }[] = [
    {
      id: "forest",
      name: t.forest.name,
      hint: t.forest.hint,
      swatch: <span className="block size-4 rounded-[3px] bg-chinar" />,
    },
    {
      id: "ice2000",
      name: t.ice2000.name,
      hint: t.ice2000.hint,
      swatch: <span className="block size-4 rounded-[3px] bg-ice" />,
    },
    {
      id: "iceLia",
      name: t.iceLia.name,
      hint: t.iceLia.hint,
      swatch: <span className="block size-4 rounded-[3px] border border-dashed border-ice bg-ice-pale/70" />,
    },
  ];

  return (
    <div className="lg:relative lg:h-[calc(100dvh-var(--header-height))] lg:min-h-[640px]">
      {/* Phones: say what this is before showing the map. On wide screens the panel does it. */}
      <div className="bg-surface px-5 pt-6 pb-5 sm:px-8 lg:hidden">
        <h1 className="font-display text-[1.75rem] leading-[1.12] font-medium tracking-[-0.01em] text-balance">{t.title}</h1>
        <p className="mt-2 text-[0.95rem] text-muted">{t.lede}</p>
      </div>
      {/* The map, with the time slider laid over its lower edge. */}
      <div className="relative h-[62dvh] min-h-[400px] bg-[#e9eee9] lg:absolute lg:inset-0 lg:h-auto">
        {/* MapLibre sets "position: relative" on its container, so the sizing lives on a wrapper. */}
        <div className="absolute inset-0">
          <div ref={container} role="region" aria-label={t.mapLabel} className="h-full w-full" />
        </div>
        {status !== "ready" && (
          <p
            role="status"
            className="absolute inset-x-4 top-1/2 mx-auto w-fit max-w-sm -translate-y-1/2 rounded-xl bg-surface/95 px-4 py-3 text-center text-sm text-muted shadow-float"
          >
            {status === "error" ? t.mapError : t.mapLoading}
          </p>
        )}
        <div className="absolute inset-x-2 bottom-9 z-10 sm:inset-x-4 lg:start-[27rem] lg:end-6 lg:bottom-8 lg:mx-auto lg:max-w-3xl">
          <TimeScrubber
            years={years}
            value={state.year}
            onChange={setYear}
            labels={{ year: t.year, hint: t.yearHint, play: t.play, pause: t.pause }}
          />
        </div>
      </div>

      {/* The panel: what you are looking at, in words. */}
      <section
        aria-label={t.layersHeading}
        className="z-10 bg-surface px-5 py-7 sm:px-8 lg:absolute lg:start-5 lg:top-5 lg:max-h-[calc(100%-2.5rem)] lg:w-[24.5rem] lg:overflow-y-auto lg:rounded-2xl lg:bg-surface/95 lg:p-7 lg:shadow-float lg:backdrop-blur-md"
      >
        <h1 className="hidden font-display text-[1.9rem] leading-[1.12] font-medium tracking-[-0.01em] text-balance lg:block">
          {t.title}
        </h1>
        <p className="mt-3 hidden text-[0.97rem] text-muted lg:block">{t.lede}</p>

        <div className="border-s-[3px] border-chinar ps-4 lg:mt-6" aria-live="polite" aria-atomic="true">
          <p>
            <span className="numeral block text-[3.25rem] font-medium tracking-tight text-ink">
              {formatNumber(current.cumulativeHa, locale, 1)}
            </span>
            <span className="mt-2 block font-medium">
              {fill(t.statForest, { year: state.year })}
            </span>
          </p>
          <p className="mt-1 text-sm text-muted">
            {fill(t.statForestContext, {
              pct: formatNumber((100 * current.cumulativeHa) / forest2000Ha, locale, 2),
              forest: formatNumber(forest2000Ha, locale),
            })}
          </p>
        </div>

        <h2 className="mt-7 text-sm font-semibold text-muted">{t.layersHeading}</h2>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {layerRows.map((row) => {
            const on = state.layers.includes(row.id);
            return (
              <li key={row.id}>
                <label className="flex cursor-pointer items-start gap-3 py-3">
                  <span className="mt-1 shrink-0">{row.swatch}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{row.name}</span>
                    <span className="mt-0.5 block text-sm text-muted">{row.hint}</span>
                    {row.id === "forest" && (
                      <span className="mt-2 flex items-center gap-2 text-xs text-muted" aria-hidden>
                        <span>{t.forest.legendLow}</span>
                        <span className="h-2 w-24 rounded-full bg-linear-to-r from-chinar-pale via-[#d2643f] to-[#8f2610] rtl:bg-linear-to-l" />
                        <span>{t.forest.legendHigh}</span>
                      </span>
                    )}
                  </span>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggleLayer(row.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-lake peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-saffron after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4"
                  />
                </label>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col gap-2">
          <Link
            href={`/${locale}/indicators/forest-loss/`}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-lake px-5 font-medium text-white transition-colors hover:bg-lake-deep"
          >
            {t.readForest}
          </Link>
          <Link
            href={`/${locale}/indicators/glaciers/`}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-lake/40 px-5 font-medium text-lake transition-colors hover:bg-lake/5"
          >
            {t.readGlaciers}
          </Link>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            <span aria-live="polite">{copied ? t.shared : t.share}</span>
          </button>
        </div>

        <p className="mt-4 text-xs text-muted">{t.borderNote}</p>
      </section>
    </div>
  );
}
