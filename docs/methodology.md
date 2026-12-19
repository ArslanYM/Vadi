# Methodology

The public version of this page is `/methodology/` on the site. This file has the same content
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
- **Region:** pixels whose centre is inside a district polygon (geoBoundaries gbOpen ADM2, 2021),
  for the ten Kashmir valley districts. Valley totals are the sum over all ten.
- **Area:** each pixel's area is computed from its latitude on a sphere of radius 6,371,008.8 m
  (`pixel_area_ha`). At 34.2°N one pixel is about 0.064 ha.
- **Annual loss:** sum of area for forest pixels with `lossyear == year - 2000`.
- **Map grid:** blocks of 20 × 20 pixels (0.005°). Each feature stores cumulative hectares lost up
  to each year (`c2001` … `c2025`, omitted while zero) and its forest area in 2000 (`f`).

**Limits.** "Loss" means stand-replacing removal of canopy in a pixel. Selective felling, thinning
and gradual die-back are mostly missed. Gain is not included, so totals are gross loss, not net
change. Detection is weaker on steep, shadowed or snow-covered slopes. The GFC algorithm changed
for years after 2011 and again after 2015, so comparing early and late years needs care. The
dataset does not say why canopy was lost.

## Glacier outlines

- **Source:** GLIMS Glacier Database, layer `GLIMS_Glacier_Outlines`, fetched over WFS for the
  bounding box of the ten districts plus 0.05°.
- **Two epochs:** submission 834 (University of Leeds; Little Ice Age maximum reconstructed from
  moraines and trimlines; stored with nominal date 1450) and submission 566 (University of Zurich;
  Landsat scene of 2000-09-04).
- **Region:** an outline belongs to the district that contains its representative point.
- **Area:** computed in UTM zone 43N (EPSG:32643).

**Limits.** The two submissions use different methods and glacier definitions, so the difference in
total area is indicative only. The Little Ice Age maximum is not a single date. No outline newer
than 2000 is included yet.

## Air quality (PM2.5)

- **Source:** CAMS global atmospheric composition forecasts (about 0.4° grid), hourly `pm2_5`,
  through the Open-Meteo Air Quality API, for 34.08°N 74.80°E, from 2022-08-01 to the end of the
  last complete month, in Asia/Kolkata time.
- **Daily mean:** average of the hourly values; days with fewer than 18 valid hours are dropped.
- **Comparisons:** WHO 2021 guidelines (5 annual, 15 daily) and India NAAQS (40 annual, 60 daily).

**Limits.** Model output, not monitor readings. It represents an area roughly 40 km across and
smooths local peaks. The record is too short for a trend.

## Temperature, rain and snow

- **Source:** ERA5 reanalysis through the Open-Meteo Historical Weather API: daily
  `temperature_2m_mean`, `precipitation_sum`, `snowfall_sum` for the grid point nearest Srinagar,
  1950-01-01 to 2025-12-31.
- **Yearly values:** mean of daily mean temperature; sums of precipitation and snowfall.
- **Anomaly:** yearly mean minus the 1951 to 1980 mean.
- **Trend:** slope of a least-squares line through the yearly means (`linear_trend`).

**Limits.** A reanalysis is a model constrained by observations, not a station record. Early
decades have fewer observations. Snowfall in complex terrain is highly uncertain.

## Boundaries and base map

District outlines come from geoBoundaries and may differ slightly from official survey maps. The
base map draws no national or state borders.
