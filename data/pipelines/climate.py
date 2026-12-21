"""Temperature, precipitation and snowfall in the Kashmir valley since 1950.

Source
    ERA5 reanalysis (Copernicus Climate Change Service / ECMWF), served by the
    Open-Meteo Historical Weather API. Licence: CC BY 4.0. No key needed.

Important
    A reanalysis blends weather observations with a physical model on a grid
    (about 25 km here). It is the standard tool for long, gap-free records,
    but it is not the same as the readings of one weather station, and
    snowfall in mountains is its least certain variable.

Run
    python -m data.pipelines.climate  # legacy Srinagar series used by the site
    python -m data.pipelines.climate --districts-only
"""

from __future__ import annotations

import argparse
import json
from collections import defaultdict
from datetime import date, timedelta

from .common import (
    KASHMIR_DISTRICTS,
    OUTPUT_DIR,
    SRINAGAR,
    download,
    linear_trend,
    write_csv,
    write_json,
)

API = "https://archive-api.open-meteo.com/v1/archive"
FIRST_YEAR = 1950
LAST_YEAR = 2025  # last complete calendar year
BASELINE = (1951, 1980)  # the "normal" that later years are compared with


def run() -> None:
    print("Climate: Srinagar")
    path = download(
        API,
        f"openmeteo_era5_srinagar_{FIRST_YEAR}_{LAST_YEAR}.json",
        params={
            **SRINAGAR,
            "start_date": f"{FIRST_YEAR}-01-01",
            "end_date": f"{LAST_YEAR}-12-31",
            "daily": "temperature_2m_mean,precipitation_sum,snowfall_sum",
            "timezone": "Asia/Kolkata",
        },
    )
    payload = json.loads(path.read_text())
    daily = payload["daily"]

    by_year = defaultdict(lambda: {"temp": [], "precip": 0.0, "snow": 0.0})
    for day, temp, precip, snow in zip(
        daily["time"],
        daily["temperature_2m_mean"],
        daily["precipitation_sum"],
        daily["snowfall_sum"],
        strict=True,
    ):
        year = by_year[int(day[:4])]
        if temp is not None:
            year["temp"].append(temp)
        year["precip"] += precip or 0.0
        year["snow"] += snow or 0.0

    years = sorted(by_year)
    mean_temp = {y: sum(by_year[y]["temp"]) / len(by_year[y]["temp"]) for y in years}
    baseline_years = [y for y in years if BASELINE[0] <= y <= BASELINE[1]]
    baseline = sum(mean_temp[y] for y in baseline_years) / len(baseline_years)
    snow_baseline = sum(by_year[y]["snow"] for y in baseline_years) / len(baseline_years)

    write_csv(
        OUTPUT_DIR / "climate" / "srinagar.annual.csv",
        ["year", "mean_temp_c", "temp_anomaly_c", "precipitation_mm", "snowfall_cm"],
        [
            [
                y,
                round(mean_temp[y], 2),
                round(mean_temp[y] - baseline, 2),
                round(by_year[y]["precip"]),
                round(by_year[y]["snow"]),
            ]
            for y in years
        ],
    )

    recent = years[-10:]
    meta_path = OUTPUT_DIR / "climate" / "meta.json"
    saved = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    district_meta = (
        {"district_series": saved["district_series"]} if "district_series" in saved else {}
    )
    write_json(
        meta_path,
        {
            "indicator": "climate",
            "place": "Srinagar",
            "grid_point": {"latitude": payload["latitude"], "longitude": payload["longitude"]},
            "period": {"start": FIRST_YEAR, "end": LAST_YEAR},
            "kind": "ERA5 reanalysis, not a weather station",
            "baseline_period": list(BASELINE),
            "baseline_mean_temp_c": round(baseline, 2),
            "recent_period": [recent[0], recent[-1]],
            "recent_mean_temp_c": round(sum(mean_temp[y] for y in recent) / len(recent), 2),
            "recent_anomaly_c": round(
                sum(mean_temp[y] for y in recent) / len(recent) - baseline, 2
            ),
            "trend_c_per_decade": round(10 * linear_trend(years, [mean_temp[y] for y in years]), 3),
            "warmest_year": max(years, key=mean_temp.get),
            "baseline_snowfall_cm": round(snow_baseline),
            "recent_snowfall_cm": round(sum(by_year[y]["snow"] for y in recent) / len(recent)),
            "pipeline": "data/pipelines/climate.py",
            **district_meta,
        },
    )
    print(f"  {years[0]}-{years[-1]}, baseline {baseline:.2f} °C")


DISTRICT_VARIABLES = ("temperature_2m_mean", "precipitation_sum", "snowfall_sum")
DISTRICT_TIMEZONE = "Asia/Kolkata"


def district_points() -> dict[str, dict[str, float]]:
    """Use a point on the pinned geometry, retaining Srinagar's existing city point."""
    import geopandas as gpd

    districts = gpd.read_file(OUTPUT_DIR / "regions" / "kashmir-districts.geojson")
    names = sorted(KASHMIR_DISTRICTS.values())
    if sorted(districts["name"]) != names:
        raise ValueError("Expected one geometry for each of the ten Kashmir valley districts")
    points = {}
    for district in districts.sort_values("name").itertuples():
        point = district.geometry.representative_point()
        points[district.name] = {"latitude": round(point.y, 5), "longitude": round(point.x, 5)}
    points["Srinagar"] = SRINAGAR
    return points


def district_series(name: str, point: dict[str, float]) -> tuple[list[list], dict]:
    """Compute annual values only after checking that every source day is present."""
    by_year = defaultdict(list)
    grid_point = None
    for start in range(FIRST_YEAR, LAST_YEAR + 1, 10):
        end = min(start + 9, LAST_YEAR)
        first_day, last_day = date(start, 1, 1), date(end, 12, 31)
        path = download(
            API,
            f"openmeteo_era5_district_{name.lower()}_{start}_{end}.json",
            params={
                **point,
                "start_date": first_day.isoformat(),
                "end_date": last_day.isoformat(),
                "daily": ",".join(DISTRICT_VARIABLES),
                "timezone": DISTRICT_TIMEZONE,
                "models": "era5",
            },
        )
        payload = json.loads(path.read_text())
        returned_grid = {key: payload[key] for key in ("latitude", "longitude")}
        if grid_point is not None and grid_point != returned_grid:
            raise ValueError(f"{name}: ERA5 grid point changed between date ranges")
        grid_point = returned_grid
        daily = payload["daily"]
        expected_dates = [
            (first_day + timedelta(days=offset)).isoformat()
            for offset in range((last_day - first_day).days + 1)
        ]
        if daily["time"] != expected_dates:
            raise ValueError(f"{name}: incomplete daily ERA5 dates for {start}-{end}")
        for day, temp, precip, snow in zip(
            daily["time"], *(daily[key] for key in DISTRICT_VARIABLES), strict=True
        ):
            if temp is None or precip is None or snow is None:
                raise ValueError(f"{name}: missing daily ERA5 values for {day}")
            by_year[int(day[:4])].append((temp, precip, snow))

    rows = []
    for year, values in sorted(by_year.items()):
        temp, precip, snow = zip(*values, strict=True)
        rows.append([year, round(sum(temp) / len(temp), 2), round(sum(precip)), round(sum(snow))])
    return rows, grid_point


def run_districts() -> None:
    """Write the district dataset without changing the legacy Srinagar series or summary."""
    print("Climate: ten Kashmir valley districts (ERA5)")
    out = OUTPUT_DIR / "climate"
    meta = json.loads((out / "meta.json").read_text())
    districts, outputs = {}, {}
    for name, point in district_points().items():
        rows, grid_point = district_series(name, point)
        filename = f"{name.lower()}.era5.annual.csv"
        outputs[filename] = rows
        districts[name] = {"csv": filename, "requested_point": point, "grid_point": grid_point}

    for filename, rows in outputs.items():
        write_csv(out / filename, ["year", "mean_temp_c", "precipitation_mm", "snowfall_cm"], rows)
    meta["district_series"] = {
        "kind": "ERA5 reanalysis at one point per district; not a district average",
        "source": "Copernicus Climate Change Service / ECMWF via Open-Meteo Historical Weather API",
        "license": "CC BY 4.0",
        "model": "era5",
        "period": {"start": FIRST_YEAR, "end": LAST_YEAR},
        "timezone": DISTRICT_TIMEZONE,
        "districts": districts,
    }
    write_json(out / "meta.json", meta)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--districts-only", action="store_true", help="Build the ten ERA5 series")
    if parser.parse_args().districts_only:
        run_districts()
    else:
        run()
