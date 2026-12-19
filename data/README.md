# Data pipelines

These scripts turn large public datasets into the small files the website reads from
`public/data/`. They need no account, key or login.

## Run them

From the repository root, with Python 3.11 or newer:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r data/requirements.txt
python -m data.pipelines.run_all
```

The first run downloads about 150 MB into `data/cache/` (ignored by git). Later runs reuse it.
Then check that nothing changed unexpectedly: `git diff public/data`.

## What each script does

| Script | Reads | Writes into `public/data/` |
| --- | --- | --- |
| `forest_loss.py` | Global Forest Change GFC-2025-v1.13 (tile 40N_070E), geoBoundaries | `forest-loss/` (valley and district CSVs, map grid, meta), `regions/kashmir-districts.geojson` |
| `glaciers.py` | GLIMS Glacier Database (WFS) | `glaciers/` (outlines, per-district CSV, meta) |
| `air_quality.py` | CAMS global model via Open-Meteo | `air/` (daily and monthly PM2.5 for Srinagar, meta) |
| `climate.py` | ERA5 reanalysis via Open-Meteo | `climate/` (yearly temperature, rain, snow for Srinagar, meta) |
| `common.py` | | shared helpers: download cache, district list, pixel area, trend |

Run one script on its own with, for example, `python -m data.pipelines.climate`.

## Reproducibility

- Forest, boundary and climate inputs are pinned to exact versions or fixed date ranges, so their
  outputs are identical on every run.
- GLIMS is a live database, and the air series grows by one month each month. Each run records
  the retrieval date or period in `meta.json`.
- Library versions are pinned in `requirements.txt`.

## Why not Google Earth Engine?

Earth Engine needs a registered Google account and project, which would stop many volunteers from
rerunning the numbers. The same source files are published openly, so we read them directly.

## Tests

```bash
ruff check data && pytest
```
