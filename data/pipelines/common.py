"""Shared helpers for Vadi data pipelines.

Every pipeline follows the same three steps:

1. download public source files into ``data/cache/`` (never committed),
2. compute a small, web-ready summary,
3. write GeoJSON / CSV / a ``meta.json`` into ``public/data/`` (committed).

Nothing here needs an account or an API key.
"""

from __future__ import annotations

import csv
import json
import math
from pathlib import Path

import requests

REPO_ROOT = Path(__file__).resolve().parents[2]
CACHE_DIR = REPO_ROOT / "data" / "cache"
OUTPUT_DIR = REPO_ROOT / "public" / "data"

# geoBoundaries gbOpen, India ADM2 (districts). The URL contains a content hash,
# so it always returns the same file.
GEOBOUNDARIES_URL = (
    "https://www.geoboundaries.org/data/snapshots/"
    "1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/"
    "gbOpen/IND/ADM2/geoBoundaries-IND-ADM2.geojson"
)

EARTH_RADIUS_M = 6_371_008.8  # mean radius, IUGG


def download(url: str, filename: str, *, params: dict | None = None) -> Path:
    """Download ``url`` into the cache once and return the local path."""
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    path = CACHE_DIR / filename
    if path.exists() and path.stat().st_size > 0:
        return path
    print(f"  downloading {filename} ...")
    with requests.get(url, params=params, stream=True, timeout=300) as response:
        response.raise_for_status()
        tmp = path.with_suffix(path.suffix + ".part")
        with tmp.open("wb") as fh:
            for chunk in response.iter_content(chunk_size=1 << 20):
                fh.write(chunk)
        tmp.rename(path)
    return path


def load_district(name: str):
    """Return a one-row GeoDataFrame (EPSG:4326) for an Indian district."""
    import geopandas as gpd

    path = download(GEOBOUNDARIES_URL, "geoBoundaries-IND-ADM2.geojson")
    districts = gpd.read_file(path)
    match = districts[districts["shapeName"].str.lower() == name.lower()]
    if len(match) != 1:
        raise ValueError(f"expected exactly one district named {name!r}, found {len(match)}")
    return match.to_crs(4326).reset_index(drop=True)


def pixel_area_ha(lat_deg: float, pixel_deg: float) -> float:
    """Area in hectares of a square lat/lon pixel centred on ``lat_deg``.

    Pixels in a lat/lon grid get narrower towards the poles, so area depends
    on latitude. Spherical approximation; error is well under 0.5% here.
    """
    d = math.radians(pixel_deg)
    height_m = EARTH_RADIUS_M * d
    width_m = EARTH_RADIUS_M * d * math.cos(math.radians(lat_deg))
    return height_m * width_m / 10_000


def cumulative(values: list[float]) -> list[float]:
    """Running total, e.g. [1, 2, 3] -> [1, 3, 6]."""
    out, total = [], 0.0
    for value in values:
        total += value
        out.append(total)
    return out


def write_json(path: Path, data, *, compact: bool = False) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        if compact:
            json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
        else:
            json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(f"  wrote {path.relative_to(REPO_ROOT)}")


def write_csv(path: Path, header: list[str], rows: list[list]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.writer(fh, lineterminator="\n")
        writer.writerow(header)
        writer.writerows(rows)
    print(f"  wrote {path.relative_to(REPO_ROOT)}")


def round_coords(geometry: dict, digits: int = 5) -> dict:
    """Round every coordinate in a GeoJSON geometry (5 digits is about 1 m)."""

    def walk(node):
        if isinstance(node, (list, tuple)):
            if node and isinstance(node[0], (int, float)):
                return [round(node[0], digits), round(node[1], digits)]
            return [walk(child) for child in node]
        return node

    return {**geometry, "coordinates": walk(geometry["coordinates"])}
