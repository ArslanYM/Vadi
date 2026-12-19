"""Temperature, rain and snowfall in Srinagar since 1950.

Source
    ERA5 reanalysis (Copernicus Climate Change Service / ECMWF), served by the
    Open-Meteo Historical Weather API. Licence: CC BY 4.0. No key needed.

Important
    A reanalysis blends weather observations with a physical model on a grid
    (about 25 km here). It is the standard tool for long, gap-free records,
    but it is not the same as the readings of one weather station, and
    snowfall in mountains is its least certain variable.

Run
    python -m data.pipelines.climate
"""

from __future__ import annotations

import json
from collections import defaultdict

from .common import OUTPUT_DIR, SRINAGAR, download, linear_trend, write_csv, write_json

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
    write_json(
        OUTPUT_DIR / "climate" / "meta.json",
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
        },
    )
    print(f"  {years[0]}-{years[-1]}, baseline {baseline:.2f} °C")


if __name__ == "__main__":
    run()
