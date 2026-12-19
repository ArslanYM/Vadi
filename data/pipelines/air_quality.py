"""Fine-particle air pollution (PM2.5) in Srinagar, modelled, since August 2022.

Source
    Copernicus Atmosphere Monitoring Service (CAMS) global atmospheric
    composition forecasts, served by the Open-Meteo Air Quality API.
    Licence: CC BY 4.0. No key needed.

Important
    These are MODEL estimates on a grid of roughly 40 km, not readings from a
    monitor in the city. They show seasons and trends well but smooth out
    street-level peaks. Ground monitor data (CPCB) is planned.

Run
    python -m data.pipelines.air_quality
"""

from __future__ import annotations

import datetime as dt
import json
from collections import defaultdict

from .common import OUTPUT_DIR, SRINAGAR, download, write_csv, write_json

API = "https://air-quality-api.open-meteo.com/v1/air-quality"
START = dt.date(2022, 8, 1)  # first day the API serves for this model
WHO_DAILY = 15  # µg/m³, WHO 2021 guideline for a 24-hour mean
INDIA_DAILY = 60  # µg/m³, India's national standard for a 24-hour mean
WHO_ANNUAL = 5
INDIA_ANNUAL = 40


def last_complete_month_end(today: dt.date) -> dt.date:
    """Last day of the month before ``today``."""
    return today.replace(day=1) - dt.timedelta(days=1)


def daily_means(times: list[str], values: list[float | None]) -> dict[str, float]:
    """Average hourly values into days; skip days with under 18 valid hours."""
    by_day = defaultdict(list)
    for time, value in zip(times, values, strict=True):
        if value is not None:
            by_day[time[:10]].append(value)
    return {day: sum(v) / len(v) for day, v in sorted(by_day.items()) if len(v) >= 18}


def run() -> None:
    print("Air quality: Srinagar")
    end = last_complete_month_end(dt.date.today())
    path = download(
        API,
        f"openmeteo_pm25_srinagar_{START}_{end}.json",
        params={
            **SRINAGAR,
            "hourly": "pm2_5",
            "start_date": START.isoformat(),
            "end_date": end.isoformat(),
            "timezone": "Asia/Kolkata",
        },
    )
    hourly = json.loads(path.read_text())["hourly"]
    days = daily_means(hourly["time"], hourly["pm2_5"])

    write_csv(
        OUTPUT_DIR / "air" / "srinagar.pm25.daily.csv",
        ["date", "pm25_ug_m3"],
        [[day, round(value, 1)] for day, value in days.items()],
    )

    months = defaultdict(list)
    for day, value in days.items():
        months[day[:7]].append(value)
    write_csv(
        OUTPUT_DIR / "air" / "srinagar.pm25.monthly.csv",
        ["month", "mean_pm25_ug_m3", "days", "days_above_who_15", "days_above_india_60"],
        [
            [
                month,
                round(sum(v) / len(v), 1),
                len(v),
                sum(x > WHO_DAILY for x in v),
                sum(x > INDIA_DAILY for x in v),
            ]
            for month, v in months.items()
        ],
    )

    years = defaultdict(list)
    for day, value in days.items():
        years[day[:4]].append(value)
    full_years = {
        year: {
            "mean_pm25": round(sum(v) / len(v), 1),
            "days": len(v),
            "days_above_who_15": sum(x > WHO_DAILY for x in v),
            "days_above_india_60": sum(x > INDIA_DAILY for x in v),
        }
        for year, v in years.items()
        if len(v) >= 360
    }
    by_calendar_month = defaultdict(list)
    for day, value in days.items():
        by_calendar_month[int(day[5:7])].append(value)
    seasonal = {m: round(sum(v) / len(v), 1) for m, v in sorted(by_calendar_month.items())}

    write_json(
        OUTPUT_DIR / "air" / "meta.json",
        {
            "indicator": "air-quality",
            "place": "Srinagar",
            **SRINAGAR,
            "period": {"start": START.isoformat(), "end": end.isoformat()},
            "kind": "model estimate (CAMS global, about 40 km grid), not a ground monitor",
            "guidelines_ug_m3": {
                "who_24h": WHO_DAILY,
                "india_24h": INDIA_DAILY,
                "who_annual": WHO_ANNUAL,
                "india_annual": INDIA_ANNUAL,
            },
            "full_years": full_years,
            "mean_by_calendar_month": seasonal,
            "cleanest_month": min(seasonal, key=seasonal.get),
            "most_polluted_month": max(seasonal, key=seasonal.get),
            "pipeline": "data/pipelines/air_quality.py",
        },
    )
    print(f"  {len(days)} days, {START} to {end}")


if __name__ == "__main__":
    run()
