# Methodology

The public version of this page is `/en/methodology/` on the site. This file has the same content
with more technical detail. If they ever disagree, that is a bug: please open an issue.

## Principles

1. Every number names its source, period and method.
2. Every dataset is rebuilt by a script in `data/pipelines/`.
3. Describe what was measured before what it may mean. No alarmist wording.
4. Causes are labelled **not determined**, **likely** or **confirmed**. The last two cite evidence.

## Tree cover loss

- **Source:** Global Forest Change, version GFC-2025-v1.13 (Hansen et al., 2013), tile `40N_070E`,
  layers `treecover2000` and `lossyear`. Landsat, about 30 m (0.00025°) pixels.
- **Forest definition:** pixels with canopy cover of at least 30% in 2000 (`CANOPY_THRESHOLD`).
  Changing the threshold changes every total; 30% is the convention used by Global Forest Watch.
- **Region:** pixels whose centre is inside the district polygon (geoBoundaries gbOpen ADM2, 2021).
- **Area:** each pixel's area is computed from its latitude on a sphere of radius 6,371,008.8 m
  (`pixel_area_ha`). At 34.2°N one pixel is about 0.064 ha.
- **Annual loss:** sum of area for forest pixels with `lossyear == year - 2000`.
- **Map grid:** blocks of 20 × 20 pixels (0.005°). Each feature stores cumulative hectares lost up
  to each year (`c2001` … `c2025`) and its forest area in 2000.

**Limits.** "Loss" means stand-replacing removal of canopy in a pixel. Selective felling, thinning
and gradual die-back are mostly missed. Gain is not included, so totals are gross loss, not net
change. Detection is weaker on steep, shadowed or snow-covered slopes. The GFC algorithm changed
for years after 2011 and again after 2015, so comparing early and late years needs care. The
dataset does not say why canopy was lost.

## Glacier outlines

- **Source:** GLIMS Glacier Database, layer `GLIMS_Glacier_Outlines`, fetched over WFS for the
  district bounding box plus 0.05°.
- **Two epochs:** submission 834 (University of Leeds; Little Ice Age maximum reconstructed from
  moraines and trimlines; stored with nominal date 1450) and submission 566 (University of Zurich;
  Landsat scene of 2000-09-04).
- **Region:** an outline belongs to the district if its representative point is inside the polygon.
- **Area:** computed in UTM zone 43N (EPSG:32643).

**Limits.** The two submissions use different methods and glacier definitions, so the difference in
total area is indicative only. The Little Ice Age maximum is not a single date. No outline newer
than 2000 is included yet.

## Boundaries and base map

District outlines come from geoBoundaries and may differ slightly from official survey maps. The
base map draws no national or state borders.
