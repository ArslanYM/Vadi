# Vadi

**Kashmir's environment, measured.** Open maps and charts of forest loss, glaciers, air quality and
warming in the Kashmir valley. Every number on the site links to its source, the period it covers,
and the script that produced it.

Vadi (valley) is non-profit and built in the open by volunteers. It is designed for phones first.

## What it shows

| Indicator | Coverage | Source |
| --- | --- | --- |
| Tree cover loss | 10 valley districts, yearly, 2001 to 2025 | Global Forest Change (University of Maryland) |
| Glacier outlines | 10 districts, year 2000 and Little Ice Age peak | GLIMS Glacier Database |
| Air quality (PM2.5) | Srinagar, daily since August 2022, model estimate | Copernicus CAMS via Open-Meteo |
| Temperature, rain, snow | Srinagar, yearly, 1950 to 2025, reanalysis | ERA5 via Open-Meteo |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer. Then:

```bash
git clone https://github.com/ArslanYM/Vadi.git && cd Vadi && npm install && npm run dev
```

Open <http://localhost:3000>. No accounts, API keys or database are needed: the map tiles are
public and the datasets are already in `public/data/`.

## What is where

```
src/app/            pages (Next.js App Router), one folder per page
src/components/     interface pieces; map/ holds the 3D map, charts/ the charts
src/lib/            small helpers (data loading, URL state, colour scales)
public/data/        the published datasets (GeoJSON, CSV, meta.json)
data/pipelines/     Python scripts that build public/data/ from public sources
docs/               methodology, architecture, how-to guides
.github/            issue templates, checks, monthly data refresh, deploy
```

## Common tasks

| I want to | Command |
| --- | --- |
| run the site locally | `npm run dev` |
| check my change before a pull request | `npm run check` |
| build the static site into `out/` | `npm run build` |
| rebuild the datasets | see [data/README.md](data/README.md) |
| put it online | see [docs/deployment.md](docs/deployment.md) |

## How it is built

- **Next.js + TypeScript + Tailwind CSS**, exported as static files, so hosting is free anywhere.
- **MapLibre GL** with 3D terrain, using free key-less tiles (OpenFreeMap, AWS open terrain).
- **Recharts** for bar charts; simple HTML for stripes, calendars and rankings.
- **Python** pipelines (rasterio, geopandas) that download public data and write small web files.

The reasons behind these choices are in [docs/architecture.md](docs/architecture.md).

## Contribute

You do not need to be a programmer. People who know the valley, GIS and remote sensing people,
translators, designers and writers are all needed.

- Start with [CONTRIBUTING.md](CONTRIBUTING.md).
- Look for issues labelled `good first issue` or `help wanted`. Starter tasks are listed in
  [docs/roadmap.md](docs/roadmap.md).
- Found a wrong number? Open a **Data correction** issue. See the
  [corrections policy](docs/corrections-policy.md).

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

Code: [MIT](LICENSE). Text and data: [CC BY 4.0](LICENSE-CONTENT.md), with one exception explained
in that file. Sources and their licences: [docs/data-sources.md](docs/data-sources.md).
