import type { Source } from "@/components/SourcesPanel";

/** Citations used on more than one page. Full list: docs/data-sources.md. */
export const sources = {
  gfc: {
    dataset: "Global Forest Change 2000 to 2025",
    url: "https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html",
    publisher: "Hansen, Potapov, Moore, Hancher et al., University of Maryland (GLAD)",
    licence: "CC BY 4.0",
    citation:
      "Hansen, M. C. et al. (2013). High-Resolution Global Maps of 21st-Century Forest Cover Change. Science 342, 850–853. Data version GFC-2025-v1.13.",
  },
  glims: {
    dataset: "GLIMS Glacier Database",
    url: "https://www.glims.org/",
    publisher: "GLIMS Consortium, hosted by NSIDC",
    licence: "Free to use with citation",
    citation:
      "GLIMS Consortium (2005, updated). GLIMS Glacier Database, Version 1. NSIDC, Boulder, Colorado. doi:10.7265/N5V98602. Submissions 566 (University of Zurich) and 834 (University of Leeds).",
  },
  boundaries: {
    dataset: "geoBoundaries gbOpen, India ADM2 (2021)",
    url: "https://www.geoboundaries.org/",
    publisher: "William & Mary geoLab",
    licence: "ODbL 1.0",
    citation: "Runfola, D. et al. (2020). geoBoundaries: A global database of political administrative boundaries. PLoS ONE 15(4): e0231866.",
  },
  cams: {
    dataset: "CAMS global atmospheric composition forecasts, via Open-Meteo Air Quality API",
    url: "https://open-meteo.com/en/docs/air-quality-api",
    publisher: "Copernicus Atmosphere Monitoring Service (ECMWF); served by Open-Meteo",
    licence: "CC BY 4.0",
    citation:
      "Generated using Copernicus Atmosphere Monitoring Service information. Open-Meteo.com Air Quality API (CC BY 4.0).",
  },
  era5: {
    dataset: "ERA5 reanalysis, via Open-Meteo Historical Weather API",
    url: "https://open-meteo.com/en/docs/historical-weather-api",
    publisher: "Copernicus Climate Change Service (ECMWF); served by Open-Meteo",
    licence: "CC BY 4.0",
    citation:
      "Hersbach, H. et al. (2020). The ERA5 global reanalysis. Q. J. R. Meteorol. Soc. 146, 1999–2049. Zippenfenig, P. (2023). Open-Meteo.com Weather API. doi:10.5281/zenodo.7970649.",
  },
} satisfies Record<string, Source>;
