# Roadmap

## Phase 1: MVP (this release)

- [x] 3D map of the valley with time slider, district picker, forest and glacier layers
- [x] Four indicator pages: forests, glaciers, air, climate, each with charts, limits, cause label, sources
- [x] Ten districts; Srinagar air (2022 onward) and climate (1950 onward)
- [x] Shareable links, preview images, offline viewing of visited pages
- [x] Methodology and corrections pages; live on GitHub Pages at <https://arslanym.github.io/Vadi/>
- [x] Logo, browser-tab and app icons, share-preview images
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

Open tasks live on GitHub, so they can be discussed and claimed:

- [Good first issues](https://github.com/ArslanYM/Vadi/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22):
  small, well-described, good for a first contribution.
- [Help wanted](https://github.com/ArslanYM/Vadi/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22):
  larger pieces that need specific knowledge (GIS, data sources, translation).

Labels: `data` (pipelines and sources), `new-indicator`, `data-correction`, `accessibility`,
`translation`, `bug`, `question`.
