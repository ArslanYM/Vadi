/**
 * English text for the whole site. This file is the source of truth:
 * other languages (see ./ur.ts) must have exactly the same keys.
 *
 * Writing rules (see docs/writing-guide.md):
 *  - plain words, short sentences, no alarm;
 *  - {curly} names are filled in with numbers from the data, never typed by hand.
 */
export const en = {
  meta: {
    title: "Vadi: environmental change in Kashmir, with sources",
    description:
      "Open maps of tree cover loss and glacier change in Kashmir. Every number links to its source, date range and method.",
  },
  nav: {
    skip: "Skip to content",
    map: "Map",
    forest: "Forests",
    glaciers: "Glaciers",
    methodology: "Methodology",
    corrections: "Corrections",
    about: "About",
    menu: "Menu",
    language: "Language",
    home: "Vadi home",
  },
  home: {
    title: "How Ganderbal's forests and glaciers have changed",
    lede: "Vadi maps what satellites have recorded in Kashmir, starting with one district. Every number links to its source.",
    layersHeading: "Shown on the map",
    forest: {
      name: "Tree cover loss",
      hint: "Each square is about 500 m wide. Darker squares lost more trees between 2001 and the year you pick.",
      legendLow: "0.1 ha",
      legendHigh: "3 ha or more",
    },
    ice2000: {
      name: "Glaciers in 2000",
      hint: "Mapped from satellite images taken on 4 September 2000.",
    },
    iceLia: {
      name: "Glaciers at their Little Ice Age peak",
      hint: "Reconstructed from the moraines they left behind, several centuries ago.",
    },
    statForest: "hectares of tree cover lost, 2001 to {year}",
    statForestContext: "{pct}% of the {forest} hectares of forest standing in 2000.",
    readForest: "Read the forest evidence",
    readGlaciers: "Read the glacier evidence",
    borderNote: "Only the district outline is drawn. Vadi shows no national or state borders.",
    year: "Year",
    yearHint: "Bars show hectares lost each year. Drag, or use the arrow keys.",
    play: "Play through the years",
    pause: "Pause",
    share: "Copy link to this view",
    shared: "Link copied",
    mapLabel: "Map of Ganderbal district",
    mapLoading: "Loading the map…",
    mapError:
      "The map could not load. Check your connection and reload the page. The numbers below do not need the map.",
    popupCell: "{ha} ha of tree cover lost here, 2001 to {year}",
    popupCellContext: "This square held {forest} ha of forest in 2000.",
    popupIce2000: "Glacier outline, September 2000",
    popupIceLia: "Glacier outline, Little Ice Age peak",
    popupArea: "{area} km²",
    unnamed: "Unnamed glacier",
  },
  indicator: {
    seeOnMap: "See it on the map",
    chartTable: "Show the numbers as a table",
    yearColumn: "Year",
    lossColumn: "Tree cover lost (ha)",
    cumulativeColumn: "Total since 2001 (ha)",
    whatItShows: "What this shows",
    whatItMisses: "What this cannot show",
    cause: "Cause",
    causeNotDetermined: "Not determined",
    causeLikely: "Likely",
    causeConfirmed: "Confirmed",
    sources: "Sources and method",
    dataset: "Dataset",
    publisher: "Published by",
    version: "Version",
    period: "Period covered",
    licence: "Licence",
    method: "Method",
    reproduce: "Reproduce it",
    reproduceText: "Run this script to rebuild every number on this page:",
    download: "Download the data",
    cite: "Cite as",
    lastBuilt: "Data retrieved",
    reportError: "Report an error in this data",
    fullMethod: "Read the full methodology",
  },
  forest: {
    title: "Tree cover loss in Ganderbal",
    lead: "Satellites recorded {total} hectares of tree cover loss in Ganderbal district between {start} and {end}. That is {pct}% of the {forest} hectares of forest that stood in 2000.",
    chartTitle: "Tree cover lost each year, in hectares",
    chartNote: "The largest loss in one year was {peak} ha, in {peakYear}.",
    tooltipLoss: "{ha} ha lost",
    shows: [
      "Each year, Landsat satellites photograph every part of the district at 30 metre detail. Researchers at the University of Maryland compare the images and flag each 30 m square where the tree canopy was removed.",
      "We count only squares that had at least 30% canopy cover in 2000, the threshold most forest monitoring uses. In Ganderbal that was {forest} hectares, about {share}% of the district.",
    ],
    misses: [
      "The method sees a loss only when most of a 30 m square is cleared. Felling single trees, thinning and slow die-back usually go unseen. Years with zero recorded loss, such as 2015 to 2023 here, do not prove that no trees were cut.",
      "It does not record regrowth or new planting, so this is not a net change in forest. Steep, shadowed and snow-covered slopes are also harder for satellites to read.",
    ],
    causeText:
      "This dataset records where canopy disappeared, not why. Fire, logging, avalanches, landslides and construction all look alike to it. Vadi will name a cause only when a published study or official record supports it.",
    method:
      "30 m pixels with at least 30% canopy in 2000, inside the district boundary, summed by year using each pixel's true ground area.",
  },
  glaciers: {
    title: "Glaciers of Ganderbal",
    lead: "In September 2000, satellite images showed {n2000} glaciers covering {a2000} km² in Ganderbal district. The moraines they left behind suggest that at their Little Ice Age peak, glaciers here covered about {aLia} km².",
    chartTitle: "Mapped glacier area, in km²",
    barLia: "Little Ice Age peak (reconstructed)",
    bar2000: "September 2000 (satellite)",
    shows: [
      "The map draws two sets of outlines from the GLIMS Glacier Database. One was traced by the University of Zurich from satellite images of 4 September 2000. The other is a University of Leeds reconstruction of each glacier's largest extent during the Little Ice Age, drawn from the ridges of rock (moraines) the ice pushed up.",
    ],
    misses: [
      "The two mappings were made by different teams with different methods, so the gap between them is an indication, not a precise measurement. The Little Ice Age peak happened at different times for different glaciers and its dating is uncertain by centuries.",
      "Vadi does not yet show an outline newer than 2000. Adding one from a recent, peer-reviewed inventory is an open task for contributors.",
    ],
    causeText:
      "The IPCC's Sixth Assessment Report (2021) finds that human influence is very likely the main driver of the global retreat of glaciers since the 1990s. We mark the cause here as likely, not confirmed, because none of our sources attributes the change in these particular glaciers.",
    method:
      "Outlines whose centre falls inside the district, from two GLIMS submissions. Areas are computed in UTM zone 43N.",
  },
  methodology: {
    title: "Methodology",
    lead: "How Vadi chooses data, turns it into maps, and words what it finds.",
    sections: [
      {
        heading: "Four rules",
        body: [
          "Every number names its source, the period it covers and the method behind it.",
          "Every dataset is rebuilt by a script in the public repository. Anyone can run it and get the same output.",
          "We describe what was measured before what it might mean, and we avoid words that alarm.",
          "A cause is labelled not determined, likely or confirmed. Likely and confirmed always cite evidence.",
        ],
      },
      {
        heading: "Tree cover loss",
        body: [
          "Source: Global Forest Change (Hansen et al., 2013), version GFC-2025-v1.13, from the GLAD lab at the University of Maryland. It is built from Landsat images at 30 m resolution.",
          "We take the pixels inside the district boundary with at least 30% canopy cover in 2000. For each year from 2001 to 2025 we add up the ground area of those pixels flagged as lost. Pixel area is calculated from latitude, because pixels on a latitude and longitude grid are narrower further north.",
          "For the map, pixels are grouped into squares of 20 by 20 pixels, about 500 m wide, so that small losses stay visible when zoomed out.",
        ],
      },
      {
        heading: "Glacier outlines",
        body: [
          "Source: the GLIMS Glacier Database, hosted by the US National Snow and Ice Data Center. GLIMS holds several mappings of the same glaciers. We use two that each cover the whole district with one method: submission 566 (University of Zurich, satellite images of 4 September 2000) and submission 834 (University of Leeds, Little Ice Age maximum).",
          "A glacier belongs to the district if the centre of its outline falls inside the boundary. GLIMS is updated over time, so each build records the date the outlines were retrieved.",
        ],
      },
      {
        heading: "Boundaries and the base map",
        body: [
          "The district outline comes from geoBoundaries (gbOpen, India ADM2, 2021). Other sources draw it slightly differently, which changes totals by a small amount.",
          "The base map uses OpenStreetMap data served by OpenFreeMap, with terrain shading from open elevation tiles. Vadi draws no national or state borders. It is a map of land, water, forest and ice.",
        ],
      },
      {
        heading: "Known limits",
        body: [
          "Satellite records are strong at showing where and when change happened and weak at showing why. They miss small changes, and mountains add shadow, snow and cloud. Each indicator page lists what its data cannot show.",
        ],
      },
    ],
  },
  corrections: {
    title: "Corrections",
    lead: "If something here is wrong, we want to fix it in the open.",
    sections: [
      {
        heading: "Report an error",
        body: [
          "Open a data correction on GitHub. Say which number or map feature is wrong, what you believe is right, and link the evidence. You do not need to know how to code.",
        ],
      },
      {
        heading: "What happens next",
        body: [
          "A volunteer maintainer checks the report against the source. If the error is ours, we fix the script, rebuild the data and note the change in the corrections log. If the error is in the source dataset, we add a note on the page and tell the data provider.",
          "Numbers are never changed quietly. Every change to the data is a public commit that anyone can inspect.",
        ],
      },
      {
        heading: "Contact",
        body: [
          "For now, GitHub is how to reach us for corrections, questions and offers of help. A contact form that does not need a GitHub account is planned.",
        ],
      },
    ],
    reportButton: "Report a data error",
    logLink: "Read the corrections log",
    contactButton: "Ask a question",
  },
  about: {
    title: "About Vadi",
    lead: "Vadi means valley. It is a non-profit, volunteer-built record of how Kashmir's land, ice and air are changing.",
    sections: [
      {
        heading: "Who it is for",
        body: [
          "Residents, students, NGOs and policymakers who want to see the evidence for themselves, in English or Urdu, on a phone.",
        ],
      },
      {
        heading: "What is here now",
        body: [
          "This first version covers one district, Ganderbal, with two layers: tree cover loss since 2001 and glacier outlines. More districts, alpine lakes and air quality in Srinagar are next.",
        ],
      },
      {
        heading: "Open by design",
        body: [
          "The code is under the MIT licence. Our text and the datasets we produce are under CC BY 4.0, except the district outline, which keeps the ODbL licence of its source. You may reuse all of it with credit.",
        ],
      },
      {
        heading: "Your privacy",
        body: [
          "Vadi sets no cookies, runs no analytics and has no accounts. Map tiles load from OpenFreeMap and Amazon's open data servers, which, like any web server, see your IP address.",
        ],
      },
    ],
    contribute: "Contribute on GitHub",
    urduNote: "",
  },
  footer: {
    tagline: "Built in the open by volunteers. No ads, no tracking.",
    code: "Code: MIT",
    data: "Text and data: CC BY 4.0",
    source: "Source code",
    mapCredit: "Map data © OpenStreetMap contributors, served by OpenFreeMap",
  },
  sources: {
    gfc: {
      dataset: "Global Forest Change 2000 to 2025",
      publisher: "Hansen, Potapov, Moore, Hancher et al., University of Maryland (GLAD)",
      licence: "CC BY 4.0",
      citation:
        "Hansen, M. C. et al. (2013). High-Resolution Global Maps of 21st-Century Forest Cover Change. Science 342, 850–853. Data version GFC-2025-v1.13.",
    },
    glims: {
      dataset: "GLIMS Glacier Database",
      publisher: "GLIMS Consortium, hosted by NSIDC",
      licence: "Free to use with citation",
      citation:
        "GLIMS Consortium (2005, updated). GLIMS Glacier Database, Version 1. NSIDC, Boulder, Colorado. doi:10.7265/N5V98602. Submissions 566 (University of Zurich) and 834 (University of Leeds).",
    },
    boundaries: {
      dataset: "geoBoundaries gbOpen, India ADM2 (2021)",
      publisher: "William & Mary geoLab",
      licence: "ODbL 1.0",
      citation:
        "Runfola, D. et al. (2020). geoBoundaries: A global database of political administrative boundaries. PLoS ONE 15(4): e0231866.",
    },
  },
};

export type Messages = typeof en;
