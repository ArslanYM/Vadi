"""Tree cover loss per year for one district, from Global Forest Change.

Source
    Hansen et al. (2013), "High-Resolution Global Maps of 21st-Century Forest
    Cover Change", Science 342. Dataset version GFC-2025-v1.13, University of
    Maryland GLAD lab. Licence: CC BY 4.0.

Method (short version; the long one is docs/methodology.md)
    * "Forest" = 30 m pixels with at least 30% tree canopy cover in 2000.
    * "Loss"   = such a pixel flagged as stand-replacing disturbance in a year.
    * Areas use the true ground size of each pixel at its latitude.

Run
    python -m data.pipelines.forest_loss --district Ganderbal
"""

from __future__ import annotations

import argparse

import numpy as np
import rasterio
from rasterio.features import geometry_mask
from rasterio.windows import from_bounds
from shapely.geometry import box, mapping

from .common import (
    OUTPUT_DIR,
    cumulative,
    download,
    load_district,
    pixel_area_ha,
    round_coords,
    write_csv,
    write_json,
)

GFC_VERSION = "GFC-2025-v1.13"
GFC_TILE = "40N_070E"  # covers 30-40°N, 70-80°E: all of Kashmir
GFC_BASE = f"https://storage.googleapis.com/earthenginepartners-hansen/{GFC_VERSION}"
FIRST_YEAR = 2001
LAST_YEAR = 2025
CANOPY_THRESHOLD = 30  # percent tree canopy cover in 2000
CELL_PIXELS = 20  # map grid cell = 20 x 20 pixels (0.005°, roughly 550 m x 460 m)


def gfc_layer(layer: str):
    name = f"Hansen_{GFC_VERSION}_{layer}_{GFC_TILE}.tif"
    return download(f"{GFC_BASE}/{name}", name)


def read_window(path, bounds):
    """Read the part of a raster covering ``bounds``, snapped to whole grid cells."""
    with rasterio.open(path) as src:
        window = from_bounds(*bounds, transform=src.transform).round_offsets().round_lengths()
        # Snap so every grid cell is a full CELL_PIXELS x CELL_PIXELS block and
        # cell edges are identical on every run.
        col0 = int(window.col_off) // CELL_PIXELS * CELL_PIXELS
        row0 = int(window.row_off) // CELL_PIXELS * CELL_PIXELS
        col1 = -(-int(window.col_off + window.width) // CELL_PIXELS) * CELL_PIXELS
        row1 = -(-int(window.row_off + window.height) // CELL_PIXELS) * CELL_PIXELS
        window = rasterio.windows.Window(col0, row0, col1 - col0, row1 - row0)
        return src.read(1, window=window), src.window_transform(window)


def block_sum(array: np.ndarray, size: int) -> np.ndarray:
    """Sum a 2-D array in non-overlapping ``size`` x ``size`` blocks."""
    rows, cols = array.shape
    return array.reshape(rows // size, size, cols // size, size).sum(axis=(1, 3))


def run(district_name: str) -> None:
    slug = district_name.lower()
    print(f"Forest loss: {district_name}")
    district = load_district(district_name)
    geometry = district.geometry.iloc[0]

    treecover, transform = read_window(gfc_layer("treecover2000"), geometry.bounds)
    lossyear, _ = read_window(gfc_layer("lossyear"), geometry.bounds)

    inside = geometry_mask([mapping(geometry)], treecover.shape, transform, invert=True)
    forest = inside & (treecover >= CANOPY_THRESHOLD)

    # Hectares per pixel, one value per raster row (depends on latitude only).
    pixel_deg = transform.a
    row_lats = transform.f + transform.e * (np.arange(treecover.shape[0]) + 0.5)
    row_area = np.array([pixel_area_ha(lat, pixel_deg) for lat in row_lats])
    area = np.broadcast_to(row_area[:, None], treecover.shape)

    years = list(range(FIRST_YEAR, LAST_YEAR + 1))
    district_ha = float((area * inside).sum())
    forest_2000_ha = float((area * forest).sum())
    annual = [float((area * (forest & (lossyear == year - 2000))).sum()) for year in years]
    running = cumulative(annual)

    # --- CSV: one row per year -------------------------------------------
    write_csv(
        OUTPUT_DIR / "forest-loss" / f"{slug}.annual.csv",
        ["year", "loss_ha", "cumulative_loss_ha", "cumulative_loss_pct_of_2000_forest"],
        [
            [year, round(loss, 2), round(total, 2), round(100 * total / forest_2000_ha, 3)]
            for year, loss, total in zip(years, annual, running, strict=True)
        ],
    )

    # --- GeoJSON: grid cells with cumulative loss per year ----------------
    cell_forest = block_sum(area * forest, CELL_PIXELS)
    cell_loss = [block_sum(area * (forest & (lossyear == y - 2000)), CELL_PIXELS) for y in years]
    cell_cumulative = np.cumsum(np.stack(cell_loss), axis=0)
    cell_deg = pixel_deg * CELL_PIXELS
    features = []
    for row, col in zip(*np.nonzero(cell_cumulative[-1] > 0), strict=True):
        west = transform.c + col * cell_deg
        north = transform.f - row * cell_deg
        cell = box(west, north - cell_deg, west + cell_deg, north)
        properties = {"forest2000_ha": round(float(cell_forest[row, col]), 2)}
        for index, year in enumerate(years):
            # c2014 = hectares lost in this cell from 2001 up to and including 2014
            properties[f"c{year}"] = round(float(cell_cumulative[index, row, col]), 2)
        features.append(
            {"type": "Feature", "geometry": round_coords(mapping(cell)), "properties": properties}
        )
    write_json(
        OUTPUT_DIR / "forest-loss" / f"{slug}.grid.geojson",
        {"type": "FeatureCollection", "features": features},
        compact=True,
    )

    # --- District outline for the map ------------------------------------
    outline = geometry.simplify(0.0005, preserve_topology=True)
    write_json(
        OUTPUT_DIR / "regions" / f"{slug}.geojson",
        {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": round_coords(mapping(outline)),
                    "properties": {"name": district_name, "area_ha": round(district_ha)},
                }
            ],
        },
        compact=True,
    )

    # --- Metadata: everything a reader needs to check the numbers ---------
    write_json(
        OUTPUT_DIR / "forest-loss" / f"{slug}.meta.json",
        {
            "indicator": "forest-loss",
            "region": district_name,
            "period": {"start": FIRST_YEAR, "end": LAST_YEAR},
            "baseline_year": 2000,
            "district_area_ha": round(district_ha),
            "forest_2000_ha": round(forest_2000_ha),
            "total_loss_ha": round(running[-1], 1),
            "total_loss_pct_of_2000_forest": round(100 * running[-1] / forest_2000_ha, 2),
            "peak_year": years[int(np.argmax(annual))],
            "canopy_threshold_pct": CANOPY_THRESHOLD,
            "grid_cell_degrees": cell_deg,
            "grid_cells_with_loss": len(features),
            "dataset_version": GFC_VERSION,
            "pipeline": "data/pipelines/forest_loss.py",
        },
    )
    print(
        f"  {district_name}: {forest_2000_ha:,.0f} ha forest in 2000, "
        f"{running[-1]:,.1f} ha lost {FIRST_YEAR}-{LAST_YEAR}"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--district", default="Ganderbal")
    run(parser.parse_args().district)
