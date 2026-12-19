<p align="center">
  <img src="public/icons/icon.svg" width="88" alt="Vadi logo: two snow peaks forming a V, with the sun rising between them and a river below">
</p>

# Vadi

**Kashmir's environment, measured.** Open maps and charts of forest loss, glaciers, air quality and
warming in the Kashmir valley. Every number on the site links to its source, the period it covers,
and the script that produced it.

**Live site: <https://arslanym.github.io/Vadi/>**

Vadi (valley) is non-profit and built in the open by volunteers. It is designed for phones first.

[![The Vadi map: 3D terrain of the Kashmir valley with tree cover loss and glaciers](docs/images/home.jpg)](https://arslanym.github.io/Vadi/)

## Features

- **3D terrain map** of the valley with tree cover loss and glacier outlines draped over the
  mountains. Switch to a flat map with one button.
- **Time slider** from 2001 to 2025 whose track is a bar chart of loss per year. Press play to
  watch the years pass.
- **District picker**: choose one of ten districts (or tap it on the map) and the camera, the
  numbers and the slider all switch to that district.
- **Four indicator pages** (forests, glaciers, air, climate), each with charts, "what this shows",
  "what this cannot show", a cause label (not determined, likely or confirmed), sources and
  downloads.
- **Warming stripes** for Srinagar since 1950 and a **calendar of every day's air** since 2022.
- **Shareable links**: the address always holds the current year, layers, district and map
  position, for example `/?y=2012&l=forest&d=shopian`.
- **Works offline** for pages you have already opened, and can be installed as an app.
- **No tracking**: no cookies, analytics, accounts or ads.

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
docs/               methodology, architecture, design, how-to guides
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
- **GitHub Actions** for checks on every pull request, a monthly data refresh, and free hosting
  on GitHub Pages.
- **Python** pipelines (rasterio, geopandas) that download public data and write small web files.

The reasons behind these choices are in [docs/architecture.md](docs/architecture.md). Colours,
fonts and the logo are described in [docs/design.md](docs/design.md).

## Contribute

You do not need to be a programmer. People who know the valley, GIS and remote sensing people,
translators, designers and writers are all needed.

- Start with [CONTRIBUTING.md](CONTRIBUTING.md).
- Pick a task: [good first issues](https://github.com/ArslanYM/Vadi/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
  or [help wanted](https://github.com/ArslanYM/Vadi/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22).
  The bigger picture is in [docs/roadmap.md](docs/roadmap.md).
- Found a wrong number? Open a **Data correction** issue. See the
  [corrections policy](docs/corrections-policy.md).

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

Code: [MIT](LICENSE). Text and data: [CC BY 4.0](LICENSE-CONTENT.md), with one exception explained
in that file. Sources and their licences: [docs/data-sources.md](docs/data-sources.md).
