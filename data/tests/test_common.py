import math

from data.pipelines.common import cumulative, pixel_area_ha, round_coords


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
