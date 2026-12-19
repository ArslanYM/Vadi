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

The first run downloads about 60 MB into `data/cache/` (ignored by git). Later runs reuse it.
Then check that nothing changed unexpectedly: `git diff public/data`.

## What each script does

| Script | Reads | Writes |
| --- | --- | --- |
| `pipelines/forest_loss.py` | Global Forest Change GFC-2025-v1.13 (tile 40N_070E), geoBoundaries | `forest-loss/<district>.annual.csv`, `.grid.geojson`, `.meta.json`, `regions/<district>.geojson` |
| `pipelines/glaciers.py` | GLIMS Glacier Database (WFS), geoBoundaries | `glaciers/<district>.geojson`, `.summary.csv`, `.meta.json` |
| `pipelines/common.py` | | shared helpers: download cache, district lookup, pixel area |

Run one script for another district, for example:

```bash
python -m data.pipelines.forest_loss --district Anantnag
```

## Reproducibility

- Forest and boundary inputs are pinned to exact versions, so their outputs are identical on
  every run.
- GLIMS is a live database. Each run records the retrieval date in `meta.json`; outputs change
  only if GLIMS changes the two submissions we use.
- Library versions are pinned in `requirements.txt`.

## Why not Google Earth Engine?

Earth Engine needs a registered Google account and project, which would stop many volunteers from
rerunning the numbers. The same source files are published openly, so we read them directly. If a
future indicator truly needs Earth Engine, add it as a separate script and document the sign-up
steps.

## Tests

```bash
ruff check data && pytest
```
