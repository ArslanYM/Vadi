"""Rebuild every dataset. Add new pipelines to the list below.

Run
    python -m data.pipelines.run_all
"""

from . import air_quality, climate, forest_loss, glaciers

PIPELINES = [forest_loss, glaciers, air_quality, climate]

if __name__ == "__main__":
    for pipeline in PIPELINES:
        pipeline.run()
