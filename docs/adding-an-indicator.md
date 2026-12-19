# How to add an indicator or a region

## Add a district

The ten valley districts are listed in `KASHMIR_DISTRICTS` in `data/pipelines/common.py`, using
geoBoundaries' spelling mapped to the common spelling. Add a line there, rerun
`python -m data.pipelines.run_all`, and commit the changed files in `public/data/`. The map, the
district picker and the rankings pick it up on the next build.

## Add a new indicator

Open a **New indicator** issue first, so the source and method can be discussed.

1. **Source check.** Public? Licence allows reuse with credit? Versioned or dated? Peer-reviewed
   or official? Add it to `docs/data-sources.md`.
2. **Pipeline.** Create `data/pipelines/<name>.py` with a `run()` function and add it to `run_all.py`. Use
   `forest_loss.py` as the model. It must:
   - download into `data/cache/` with `common.download`,
   - write web-ready files into `public/data/<name>/` (GeoJSON under about 500 KB, a CSV, and a
     `meta.json` with source version, period and headline numbers),
   - be deterministic.
3. **Tests.** Put any pure calculation in a small function and test it in `data/tests/`.
4. **Loader.** Add a `load<Name>()` function and types to `src/lib/data.ts`.
5. **Page.** Copy `src/app/indicators/climate/` and adapt it. Every page needs headline facts,
   at least one chart, "what this shows", "what this cannot show", a cause label and a
   `SourcesPanel`. Follow `docs/writing-guide.md`. Add a card on the home page and a header link.
6. **Map layer.** Add a layer id in `src/lib/url-state.ts`, then a source, layer and panel row in
   `src/components/map/MapExplorer.tsx`.
7. **Methodology.** Add a section to `docs/methodology.md` and to `src/app/methodology/page.tsx`.
8. Run `npm run check`, `ruff check data`, `pytest`, and open a pull request.
