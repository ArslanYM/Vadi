# Licence for content and data

The **code** in this repository is under the MIT licence (see `LICENSE`).

Everything else Vadi contributors write or produce is under
[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/):

- the text of the site (`src/app/`) and the documentation (`docs/`),
- the datasets our pipelines produce in `public/data/` (forest loss, glaciers, air, climate).

Suggested credit: "Vadi contributors, https://github.com/ArslanYM/Vadi, CC BY 4.0",
plus the original source named in each dataset's `meta.json`.

## Exception: district outlines

`public/data/regions/*.geojson` is derived from geoBoundaries gbOpen (India ADM2), which is under the
[Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Those files stay under ODbL. If you adapt them, you must share the result under ODbL too.

## Upstream sources we build on

| Source | Used for | Licence |
| --- | --- | --- |
| Global Forest Change, Hansen et al. / UMD GLAD | tree cover loss | CC BY 4.0 |
| GLIMS Glacier Database, NSIDC | glacier outlines | free with citation |
| CAMS global model via Open-Meteo | air quality | CC BY 4.0 |
| ERA5 reanalysis via Open-Meteo | temperature, rain, snow | CC BY 4.0 |
| geoBoundaries gbOpen | district outlines | ODbL 1.0 |
| OpenStreetMap via OpenFreeMap | base map | ODbL 1.0 |
| Mapzen terrain tiles on AWS Open Data | hill shading | see tilezen/joerd attribution |

Full citations: [docs/data-sources.md](docs/data-sources.md).
