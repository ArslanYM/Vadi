# How to add an indicator or a region

## Add a district to an existing indicator

1. Run the pipeline for it: `python -m data.pipelines.forest_loss --district Anantnag`.
   The name must match geoBoundaries' spelling (for example `Baramula`, `Badgam`, `Shupiyan`).
2. Add the job to `JOBS` in `data/pipelines/run_all.py`.
3. Commit the new files in `public/data/`.
4. The site currently reads one region, set in `src/lib/site.ts`. Making the region selectable is
   an open task (see the roadmap).

## Add a new indicator

Open a **New indicator** issue first, so the source and method can be discussed.

1. **Source check.** Public? Licence allows reuse with credit? Versioned or dated? Peer-reviewed
   or official? Add it to `docs/data-sources.md`.
2. **Pipeline.** Create `data/pipelines/<name>.py` with a `run(district)` function. Use
   `forest_loss.py` as the model. It must:
   - download into `data/cache/` with `common.download`,
   - write web-ready files into `public/data/<name>/` (GeoJSON under about 500 KB, a CSV, and a
     `meta.json` with source version, period and headline numbers),
   - be deterministic.
3. **Tests.** Put any pure calculation in a small function and test it in `data/tests/`.
4. **Text.** Add a block to `src/i18n/messages/en.ts` and `ur.ts`: title, lead, what it shows,
   what it cannot show, cause text, method. Follow `docs/writing-guide.md`.
5. **Page.** Copy `src/app/[locale]/indicators/forest-loss/` and adapt it. Every page needs a
   chart or figure, a plain summary, a cause label and a `SourcesPanel`.
6. **Map layer.** Add a layer id in `src/lib/url-state.ts`, then a source, layer and panel row in
   `src/components/map/MapExplorer.tsx`.
7. **Methodology.** Add a section to `docs/methodology.md` and to the `methodology` text.
8. Run `npm run check`, `ruff check data`, `pytest`, and open a pull request.
