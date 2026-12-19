"""Glacier outlines for the Kashmir valley districts, from the GLIMS Glacier Database.

Source
    GLIMS Consortium, "GLIMS Glacier Database", NSIDC,
    https://doi.org/10.7265/N5V98602. Free to use with attribution.

GLIMS stores several *analyses* of the same glaciers, made by different teams
from different imagery. We keep two, because each covers the whole region
with one consistent method:

    * "lia"  - University of Leeds reconstruction of the Little Ice Age
               maximum extent, mapped from moraines. GLIMS stores it with the
               nominal date 1450; the true date differs per glacier and is
               uncertain by centuries.
    * "2000" - University of Zurich inventory from satellite images taken on
               4 September 2000.

Run
    python -m data.pipelines.glaciers
"""

from __future__ import annotations

import datetime as dt

import geopandas as gpd
from shapely.geometry import mapping

from .common import (
    OUTPUT_DIR,
    download,
    load_districts,
    round_coords,
    write_csv,
    write_json,
)

GLIMS_WFS = "https://www.glims.org/geoserver/GLIMS/ows"
# GLIMS submission ids. Find others at https://www.glims.org/maps/glims
EPOCHS = {
    "lia": {"submission": 834, "label": "Little Ice Age maximum (reconstructed)"},
    "2000": {"submission": 566, "label": "September 2000 (satellite)"},
}
EQUAL_AREA_CRS = 32643  # UTM zone 43N: metres, accurate for Kashmir


def fetch_outlines(bounds) -> gpd.GeoDataFrame:
    west, south, east, north = (round(v, 2) for v in bounds)
    tag = f"{west}_{south}_{east}_{north}".replace(".", "p")
    path = download(
        GLIMS_WFS,
        f"glims_outlines_{tag}.json",
        params={
            "service": "WFS",
            "version": "2.0.0",
            "request": "GetFeature",
            "typeNames": "GLIMS:GLIMS_Glacier_Outlines",
            "outputFormat": "application/json",
            "srsName": "EPSG:4326",
            "bbox": f"{west},{south},{east},{north},EPSG:4326",
        },
    )
    return gpd.read_file(path)


def run() -> None:
    print("Glaciers: Kashmir valley")
    districts = load_districts()
    west, south, east, north = districts.total_bounds
    margin = 0.05  # degrees; catches glaciers that straddle the outer edge
    outlines = fetch_outlines((west - margin, south - margin, east + margin, north + margin))
    outlines = outlines[outlines["line_type"] == "glac_bound"]

    features, district_rows, epochs_meta = [], [], {}
    for epoch, spec in EPOCHS.items():
        subset = outlines[outlines["subm_id"] == spec["submission"]].copy()
        subset["area_km2"] = subset.to_crs(EQUAL_AREA_CRS).area / 1e6
        # A glacier belongs to the district that contains its centre point,
        # so each glacier is counted exactly once.
        centres = gpd.GeoDataFrame(subset[[]], geometry=subset.representative_point(), crs=4326)
        joined = gpd.sjoin(centres, districts[["name", "geometry"]], predicate="within")
        subset = subset.loc[joined.index].assign(district=joined["name"])
        subset = subset.sort_values(["glac_id", "area_km2"]).reset_index(drop=True)

        for row in subset.itertuples():
            features.append(
                {
                    "type": "Feature",
                    "geometry": round_coords(mapping(row.geometry.simplify(0.0001)), 4),
                    "properties": {
                        "epoch": epoch,
                        "district": row.district,
                        "glims_id": row.glac_id,
                        "name": row.glac_name if isinstance(row.glac_name, str) else None,
                        "area_km2": round(row.area_km2, 3),
                    },
                }
            )
        for name in districts["name"]:
            part = subset[subset["district"] == name]
            district_rows.append([name, epoch, len(part), round(float(part["area_km2"].sum()), 2)])
        total = float(subset["area_km2"].sum())
        epochs_meta[epoch] = {
            "label": spec["label"],
            "glims_submission": spec["submission"],
            "analyst_institution": subset["chief_affl"].iloc[0],
            "outlines": len(subset),
            "total_area_km2": round(total, 2),
        }
        print(f"  {spec['label']}: {len(subset)} outlines, {total:.1f} km²")

    write_json(
        OUTPUT_DIR / "glaciers" / "kashmir.geojson",
        {"type": "FeatureCollection", "features": features},
        compact=True,
    )
    write_csv(
        OUTPUT_DIR / "glaciers" / "districts.csv",
        ["district", "epoch", "outlines", "total_area_km2"],
        district_rows,
    )
    write_json(
        OUTPUT_DIR / "glaciers" / "meta.json",
        {
            "indicator": "glaciers",
            "region": "Kashmir valley (10 districts)",
            "epochs": epochs_meta,
            # GLIMS is a live database, so we record when we asked it.
            "retrieved": dt.date.today().isoformat(),
            "pipeline": "data/pipelines/glaciers.py",
        },
    )


if __name__ == "__main__":
    run()
