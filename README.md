# Vadi وادی

Open, verified data on environmental change in Kashmir: where forest was lost, how glaciers have
changed, and (soon) the air in Srinagar. Every number on the site links to its source, the period
it covers, and the script that produced it.

Vadi is non-profit and built in the open by volunteers. It is available in English and Urdu and is
designed for phones first.

**Status:** Phase 1 (MVP). One district (Ganderbal), two layers: tree cover loss 2001 to 2025 and
glacier outlines.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer. Then:

```bash
git clone https://github.com/ArslanYM/Vadi.git && cd Vadi && npm install && npm run dev
```

Open <http://localhost:3000>. No accounts, API keys or database are needed: the map tiles are
public and the datasets are already in `public/data/`.

## What is where

```
src/app/            pages (Next.js App Router); [locale] = en or ur
src/components/     interface pieces; map/ holds the map and time slider
src/i18n/messages/  all site text: en.ts (source of truth) and ur.ts
src/lib/            small helpers (URL state, data loading, formatting)
public/data/        the published datasets (GeoJSON, CSV, meta.json)
data/pipelines/     Python scripts that build public/data/ from public sources
docs/               methodology, architecture, how-to guides
.github/            issue templates and automated checks
```

## Common tasks

| I want to | Command |
| --- | --- |
| run the site locally | `npm run dev` |
| check my change before a pull request | `npm run check` |
| build the static site into `out/` | `npm run build` |
| rebuild the datasets | see [data/README.md](data/README.md) |

## How it is built

- **Next.js + TypeScript + Tailwind CSS**, exported as static files, so hosting is free anywhere.
- **MapLibre GL** for the map, with free key-less tiles from OpenFreeMap and open terrain data.
- **Recharts** for charts.
- **Python** pipelines (rasterio, geopandas) that download public data and write small web files.

The reasons behind these choices are in [docs/architecture.md](docs/architecture.md).

## Contribute

You do not need to be a programmer. Translators, people who know the valley, GIS and remote
sensing people, designers and writers are all needed.

- Start with [CONTRIBUTING.md](CONTRIBUTING.md).
- Look for issues labelled `good first issue` or `help wanted`. Starter tasks are listed in
  [docs/roadmap.md](docs/roadmap.md).
- Found a wrong number? Open a **Data correction** issue. See the
  [corrections policy](docs/corrections-policy.md).

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

Code: [MIT](LICENSE). Text and data: [CC BY 4.0](LICENSE-CONTENT.md), with one exception explained
in that file. Sources and their licences: [docs/data-sources.md](docs/data-sources.md).
