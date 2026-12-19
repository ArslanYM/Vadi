"""Rebuild every dataset. Add new pipelines to the list below.

Run
    python -m data.pipelines.run_all
"""

from . import forest_loss, glaciers

# One entry per (pipeline, district). See docs/adding-an-indicator.md.
JOBS = [
    (forest_loss, "Ganderbal"),
    (glaciers, "Ganderbal"),
]

if __name__ == "__main__":
    for pipeline, district in JOBS:
        pipeline.run(district)
