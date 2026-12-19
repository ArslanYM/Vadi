# Design notes

How Vadi looks, why, and where to change it.

## The idea

The map is the hero. It is dark, so the data glows on it: your eye goes to what changed, not to
the base map. Reading pages are light and calm, because they are for careful reading.

## Colours

All colours are defined once, in `src/app/globals.css` under `@theme`. Use the names, not hex
codes, in components (for example `bg-night`, `text-ember`).

| Name | Colour | Used for |
| --- | --- | --- |
| `night` | `#0a1512` | map, header, footer, title bands |
| `paper` / `surface` | `#f2f5f1` / `#ffffff` | reading pages and cards |
| `ink` / `muted` | `#10201b` / `#52625c` | text on light backgrounds |
| `snow` / `mist` | `#eef4f0` / `#a9bbb4` | text on dark backgrounds |
| `ember` | `#e8552b` | tree cover loss, always and only |
| `ice`, `ice-glow` | `#2f86c4`, `#8fd8ff` | glaciers, always and only |
| `saffron` | `#f2b632` | "you are here": selected district, slider marker, keyboard focus |
| `lake` | `#0e6a64` | links and switches |

Data colours mean the same thing everywhere. Do not reuse `ember` or `ice` for decoration.
Chart colour scales (temperature, PM2.5 bands) live in `src/lib/scales.ts`.

## Type

- **Instrument Serif** for headings and big figures (`font-display`, or the `figure` class for numbers).
- **Schibsted Grotesk** for everything else.

Both are downloaded at build time and served from our own site.

## Logo

Two snow peaks whose inner slopes form a "V" (vadi means valley), the sun rising in the gap, and
a river running out of it.

- Source drawing: `public/icons/icon.svg` (also the browser-tab icon).
- In the page header and footer: the same drawing as a component, `src/components/Logo.tsx`.
- Phone and app icons: PNG copies in `public/icons/` (`icon-192.png`, `icon-512.png`,
  `apple-touch-icon.png`, `favicon-48.png`).

If you change the drawing, change the SVG and the component together and regenerate the PNGs
from the SVG at the sizes in their names.

## Charts

- One series, one axis, starting at zero (`src/components/charts/Bars.tsx`).
- Stripes, calendars and rankings are plain HTML, so they work without JavaScript.
- Every chart has a title that says what it shows and its unit, and the same numbers are
  available as a table or CSV.
- Never rely on colour alone: values are written out or available on hover and in downloads.

## Motion

One orchestrated moment only: the camera gliding in to the valley when the map first loads.
Everything else moves only in response to the reader. Reduced-motion settings are respected.

## Accessibility floor

Keyboard focus is always visible (saffron ring). Tap targets are at least 44 px. Text contrast
meets WCAG AA on both light and dark backgrounds. The time slider is a native range input
underneath its custom look.
