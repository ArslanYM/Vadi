import csv
import json
from datetime import date, timedelta

import geopandas as gpd
import pytest
from shapely import Point

from data.pipelines import climate, common


def test_points_match_districts_and_use_the_existing_srinagar_location():
    districts = gpd.read_file(common.OUTPUT_DIR / "regions" / "kashmir-districts.geojson")
    points = climate.district_points()
    assert set(points) == set(common.KASHMIR_DISTRICTS.values())
    assert points["Srinagar"] == common.SRINAGAR
    for district in districts.itertuples():
        location = points[district.name]
        assert district.geometry.covers(Point(location["longitude"], location["latitude"]))


@pytest.mark.parametrize("malformed", [None, "gap", "missing_value"])
def test_district_series_checks_daily_coverage_and_aggregates_leap_year(
    tmp_path, monkeypatch, malformed
):
    monkeypatch.setattr(climate, "FIRST_YEAR", 2020)
    monkeypatch.setattr(climate, "LAST_YEAR", 2020)
    daily = {
        "time": [(date(2020, 1, 1) + timedelta(days=d)).isoformat() for d in range(366)],
        "temperature_2m_mean": [2.0] * 365 + [-2.0],
        "precipitation_sum": [2.0] * 366,
        "snowfall_sum": [0.5] * 366,
    }
    if malformed == "gap":
        for values in daily.values():
            values.pop(59)  # 29 February
    elif malformed == "missing_value":
        daily["precipitation_sum"][59] = None
    payload = tmp_path / "source.json"
    payload.write_text(json.dumps({"latitude": 34.0, "longitude": 74.75, "daily": daily}))

    def download(url, filename, *, params):
        assert params == {
            **common.SRINAGAR,
            "models": "era5",
            "timezone": "Asia/Kolkata",
            "daily": "temperature_2m_mean,precipitation_sum,snowfall_sum",
            "start_date": "2020-01-01",
            "end_date": "2020-12-31",
        }
        return payload

    monkeypatch.setattr(climate, "download", download)
    if malformed:
        with pytest.raises(ValueError, match="incomplete daily|missing daily"):
            climate.district_series("Srinagar", common.SRINAGAR)
    else:
        rows, grid = climate.district_series("Srinagar", common.SRINAGAR)
        assert rows == [[2020, 1.99, 732, 183]]
        assert grid == {"latitude": 34.0, "longitude": 74.75}


def test_district_export_leaves_legacy_srinagar_outputs_unchanged(tmp_path, monkeypatch):
    points = climate.district_points()
    out = tmp_path / "climate"
    out.mkdir()
    legacy_csv = out / "srinagar.annual.csv"
    meta = out / "meta.json"
    legacy_csv.write_bytes(b"year,mean_temp_c\n2020,10.0\n")
    original = {"place": "Srinagar", "baseline_mean_temp_c": 11.01}
    meta.write_text(json.dumps(original))
    monkeypatch.setattr(common, "REPO_ROOT", tmp_path)
    monkeypatch.setattr(climate, "OUTPUT_DIR", tmp_path)
    monkeypatch.setattr(climate, "district_points", lambda: points)
    monkeypatch.setattr(climate, "district_series", lambda name, point: ([[2020, 2, 3, 4]], point))
    climate.run_districts()
    climate.run_districts()
    updated = json.loads(meta.read_text())
    districts = updated.pop("district_series")["districts"]
    assert updated == original
    assert legacy_csv.read_bytes() == b"year,mean_temp_c\n2020,10.0\n"
    assert set(districts) == set(points)
    for district in districts.values():
        with (out / district["csv"]).open(newline="") as f:
            assert list(csv.reader(f)) == [
                ["year", "mean_temp_c", "precipitation_mm", "snowfall_cm"],
                ["2020", "2", "3", "4"],
            ]
