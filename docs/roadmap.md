# Roadmap

## Phase 1: MVP (this release)

- [x] 3D map of the valley with time slider, district picker, forest and glacier layers
- [x] Four indicator pages: forests, glaciers, air, climate, each with charts, limits, cause label, sources
- [x] Ten districts; Srinagar air (2022 onward) and climate (1950 onward)
- [x] Shareable links, preview images, offline viewing of visited pages
- [x] Methodology and corrections pages; free deploy on GitHub Pages
- [ ] Contact form that works without a GitHub account
- [ ] Urdu and Kashmiri (needs a native-speaker maintainer, see `docs/translations.md`)

## Phase 2: Community

Geotagged photo uploads with consent, EXIF stripped except location, moderation queue (Supabase
free tier, schema in `supabase/migrations/`), before/after slider, face blurring, coarse locations.

## Phase 3: Reach

Embeddable map widget, dataset download page with citations, explainer cards, full WCAG 2.2 AA audit.

## Phase 4: Scale

Jammu and Ladakh districts, ground-monitor air quality (CPCB), alpine lakes, admin dashboard,
privacy-respecting analytics only.

## Starter issues

Maintainers: create these as GitHub issues with the labels shown.

| Task | Label |
| --- | --- |
| Add ground-monitor PM2.5 for Srinagar (CPCB) as a second series next to the model | `help wanted` |
| Add a recent (post-2015) glacier outline from a peer-reviewed inventory | `help wanted` |
| Confirm and cite the primary papers behind GLIMS submissions 566 and 834 | `good first issue` |
| Add IMD station temperature for Srinagar to compare with ERA5 | `help wanted` |
| Per-district climate series (one ERA5 point per district) | `good first issue` |
| Add an alpine lake layer (for example Gangabal, Wular extent) | `help wanted` |
| List glaciers as a table for keyboard and screen-reader users | `good first issue` |
| Automated accessibility test (axe) in CI | `good first issue` |
| Label PM2.5 guideline lines without overlapping bars | `good first issue` |
| Restore Urdu with a native-speaker reviewer | `help wanted` |
