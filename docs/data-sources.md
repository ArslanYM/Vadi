# Data sources

Every dataset Vadi uses, with its licence and how to cite it. Add a row here whenever you add data.

| Dataset | Used for | Version / date | Licence | Access |
| --- | --- | --- | --- | --- |
| Global Forest Change | tree cover loss | GFC-2025-v1.13 | CC BY 4.0 | <https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html> |
| GLIMS Glacier Database | glacier outlines | submissions 566, 834; retrieval date in `meta.json` | free with citation | <https://www.glims.org/> |
| geoBoundaries gbOpen, India ADM2 | district outline | 2021 boundary, pinned snapshot | ODbL 1.0 | <https://www.geoboundaries.org/> |
| OpenStreetMap, served by OpenFreeMap | base map tiles | live | ODbL 1.0 | <https://openfreemap.org/> |
| Mapzen terrain tiles (AWS Open Data) | hill shading | static | mixed open sources | <https://registry.opendata.aws/terrain-tiles/> |

## Citations

- Hansen, M. C., Potapov, P. V., Moore, R., Hancher, M., et al. (2013). High-Resolution Global Maps
  of 21st-Century Forest Cover Change. *Science* 342, 850–853. doi:10.1126/science.1244693
- GLIMS Consortium (2005, updated). GLIMS Glacier Database, Version 1. NSIDC, Boulder, Colorado.
  doi:10.7265/N5V98602
- Runfola, D. et al. (2020). geoBoundaries: A global database of political administrative
  boundaries. *PLoS ONE* 15(4): e0231866.
- IPCC (2021). Climate Change 2021: The Physical Science Basis, Summary for Policymakers, A.1.5
  (used for the glacier cause label).

## To verify

Maintainers should confirm the primary publications behind GLIMS submissions 566 and 834 from the
GLIMS submission metadata and add them here. This is tracked in `docs/roadmap.md`.
