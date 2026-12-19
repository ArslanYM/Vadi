# Architecture

## The short version

```
public sources ──▶ data/pipelines/*.py ──▶ public/data/*.{geojson,csv,json} ──▶ Next.js build ──▶ static site (out/)
 (GFC, GLIMS,         (Python, run rarely)     (small, committed to git)         (npm run build)    (any free host)
```

There is no server and no database in Phase 1. The site is a folder of files.

## Decisions and why

| Decision | Why |
| --- | --- |
| **Static export** (`output: "export"`) | Free to host anywhere (Cloudflare Pages, Netlify, Vercel, GitHub Pages), fast on slow phones, nothing to keep running or to attack. |
| **Datasets committed in `public/data/`** | A new contributor can run the site in one command without running Python. Every data change is a reviewable git diff. |
| **Direct downloads, not Earth Engine** | Pipelines must be rerunnable by anyone without an account. See `data/README.md`. |
| **OpenFreeMap tiles + AWS terrain tiles** | No API key, no usage bill, open licences. |
| **Our own map style, no boundary layer** | The map shows land, water, forest and ice. It draws no national or state borders. |
| **Grid squares for forest loss** | Loss here is small and scattered; 30 m pixels vanish when zoomed out. About 500 m squares stay visible and keep the file small (about 150 KB compressed). |
| **English only for now** | One language done carefully beats two done loosely. See `docs/translations.md`. |
| **3D terrain on a dark base map** | The valley's shape explains where forest and ice are. A dark map lets the data glow and keeps attention on it. |
| **Open-Meteo for air and climate** | Free, key-less access to Copernicus CAMS and ERA5. Clearly labelled as model estimates. |
| **URL holds the map state** | `?y=2012&l=forest,ice2000&d=shopian#map=...` makes every view shareable, with no accounts. |
| **Tiny hand-written service worker** | Offline viewing of visited pages and data, without a build plugin. |

## Request flow in the browser

1. The HTML for `/` arrives with the text, charts and headline numbers already in it.
2. `MapExplorer` loads (client only), reads `?y=`, `?l=` and `?d=` from the address, and creates the map.
3. MapLibre fetches the base tiles (OpenFreeMap), terrain tiles (AWS) and our GeoJSON from `/data/`.
4. Moving the time slider changes one paint expression; no data is refetched.

## Key files

- `src/components/map/MapExplorer.tsx`: the map, layer switches and popups
- `src/components/map/TimeScrubber.tsx`: the year slider with its bar chart
- `src/components/map/style.ts`: base map style and data colours
- `src/lib/url-state.ts`: reading and writing the shareable link (unit tested)
- `src/lib/data.ts`: build-time loading of `public/data/`
- `src/components/charts/`: bar chart, warming stripes, air calendar, rankings
- `src/lib/scales.ts`: colour scales shared by charts

## Publishing

`.github/workflows/deploy.yml` builds the site on every push to `main` and publishes it to GitHub
Pages. Because the site is served from `/Vadi/` there, the build sets `NEXT_PUBLIC_BASE_PATH`.
Any address that points at a file in `public/` must go through `asset()` in `src/lib/site.ts`
so it works both locally and under that sub-folder. Details: `docs/deployment.md`.

## Later phases

- **Phase 2 (photos):** Supabase free tier for uploads and a moderation queue. The schema will
  live in `supabase/migrations/`. The static site calls Supabase from the browser; EXIF stripping
  happens in the browser before upload.
- **Phase 4 (daily air quality):** a scheduled GitHub Action writes new CSV files and the host
  rebuilds. Still no server.
