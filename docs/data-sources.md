# Data sources

Every dataset Vadi uses, with its licence and how to cite it. Add a row here whenever you add data.

| Dataset | Used for | Version / date | Licence | Access |
| --- | --- | --- | --- | --- |
| Global Forest Change | tree cover loss | GFC-2025-v1.13 | CC BY 4.0 | <https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html> |
| GLIMS Glacier Database | glacier outlines | submissions 566, 834; retrieval date in `meta.json` | free with citation | <https://www.glims.org/> |
| CAMS global atmospheric composition, via Open-Meteo | PM2.5 in Srinagar | from 2022-08-01; period in `meta.json` | CC BY 4.0 | <https://open-meteo.com/en/docs/air-quality-api> |
| ERA5 reanalysis, via Open-Meteo | temperature, rain, snow in Srinagar | 1950 to 2025 | CC BY 4.0 | <https://open-meteo.com/en/docs/historical-weather-api> |
| ERA5 reanalysis, via Open-Meteo | Temperature, total precipitation and snowfall at one point per Kashmir valley district | 1950 to 2025; points in `climate/meta.json` | CC BY 4.0 | <https://open-meteo.com/en/docs/historical-weather-api> |
| geoBoundaries gbOpen, India ADM2 | district outlines | 2021 boundary, pinned snapshot | ODbL 1.0 | <https://www.geoboundaries.org/> |
| OpenStreetMap, served by OpenFreeMap | base map tiles | live | ODbL 1.0 | <https://openfreemap.org/> |
| Mapzen terrain tiles (AWS Open Data) | hill shading and 3D terrain | static | mixed open sources | <https://registry.opendata.aws/terrain-tiles/> |

## Guidelines used for comparison

- WHO global air quality guidelines (2021): PM2.5 5 µg/m³ annual mean, 15 µg/m³ 24-hour mean.
- India National Ambient Air Quality Standards (2009): PM2.5 40 µg/m³ annual, 60 µg/m³ 24-hour.

## Citations

- Hansen, M. C., Potapov, P. V., Moore, R., Hancher, M., et al. (2013). High-Resolution Global Maps
  of 21st-Century Forest Cover Change. *Science* 342, 850–853. doi:10.1126/science.1244693
- GLIMS Consortium (2005, updated). GLIMS Glacier Database, Version 1. NSIDC, Boulder, Colorado.
  doi:10.7265/N5V98602
- Hersbach, H. et al. (2020). The ERA5 global reanalysis. *Q. J. R. Meteorol. Soc.* 146, 1999–2049.
- Copernicus Atmosphere Monitoring Service information (CAMS global forecasts).
- Zippenfenig, P. (2023). Open-Meteo.com Weather API. doi:10.5281/zenodo.7970649
- Runfola, D. et al. (2020). geoBoundaries: A global database of political administrative
  boundaries. *PLoS ONE* 15(4): e0231866.
- IPCC (2021). Climate Change 2021: The Physical Science Basis, Summary for Policymakers, A.1 and
  A.1.5 (used for the climate and glacier cause labels).

## To verify

Maintainers should confirm the primary publications behind GLIMS submissions 566 and 834 from the
GLIMS submission metadata and add them here. This is tracked in `docs/roadmap.md`.
