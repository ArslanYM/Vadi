import datetime as dt
import math

from data.pipelines.air_quality import daily_means, last_complete_month_end
from data.pipelines.common import cumulative, linear_trend, pixel_area_ha, round_coords


def test_pixel_area_shrinks_with_latitude():
    equator = pixel_area_ha(0, 0.00025)
    kashmir = pixel_area_ha(34.2, 0.00025)
    assert math.isclose(equator, 0.0773, abs_tol=0.0005)  # ~27.8 m x 27.8 m
    assert math.isclose(kashmir / equator, math.cos(math.radians(34.2)), rel_tol=1e-9)


def test_cumulative():
    assert cumulative([1, 2, 3]) == [1, 3, 6]
    assert cumulative([]) == []


def test_round_coords_handles_nested_polygons():
    geometry = {"type": "Polygon", "coordinates": [[[74.123456789, 34.987654321], [75, 35]]]}
    assert round_coords(geometry, 3)["coordinates"] == [[[74.123, 34.988], [75, 35]]]


def test_linear_trend_recovers_a_known_slope():
    xs = [1950, 1960, 1970, 1980]
    assert math.isclose(linear_trend(xs, [10 + 0.02 * (x - 1950) for x in xs]), 0.02)


def test_last_complete_month_end():
    assert last_complete_month_end(dt.date(2026, 12, 19)) == dt.date(2026, 11, 30)
    assert last_complete_month_end(dt.date(2026, 1, 1)) == dt.date(2025, 12, 31)


def test_daily_means_drops_days_with_too_few_hours():
    full = [f"2024-01-01T{h:02d}:00" for h in range(24)]
    sparse = [f"2024-01-02T{h:02d}:00" for h in range(5)]
    days = daily_means(full + sparse, [10.0] * 24 + [99.0] * 5)
    assert days == {"2024-01-01": 10.0}
