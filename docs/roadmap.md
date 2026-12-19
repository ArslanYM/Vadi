# Roadmap

## Phase 1: MVP (in progress)

- [x] Map with time slider, one forest indicator, one glacier layer (Ganderbal)
- [x] Indicator pages with chart, plain summary, cause label and sources panel
- [x] English and Urdu, right-to-left layout
- [x] Shareable links and preview images
- [x] Methodology and corrections pages
- [ ] Native-speaker review of Urdu
- [ ] Contact form that works without a GitHub account
- [ ] Deploy to a public address

## Phase 2: Community

Geotagged photo uploads with consent, EXIF stripped except location, moderation queue (Supabase
free tier, schema in `supabase/migrations/`), before/after slider, face blurring, coarse locations.

## Phase 3: Reach

Full offline mode, embeddable map widget, dataset download page with citations, explainer cards,
WCAG 2.2 AA audit.

## Phase 4: Scale

More districts and indicators, daily air quality (CPCB), admin dashboard, privacy-respecting
analytics only.

## Starter issues

Maintainers: create these as GitHub issues with the labels shown.

| Task | Label |
| --- | --- |
| Review Urdu text in `ur.ts` for natural wording | `good first issue` |
| Translate the "period covered" lines in the sources panel | `good first issue` |
| Add Urdu share-preview images | `help wanted` |
| Add a district picker; run pipelines for Srinagar, Anantnag, Bandipore | `help wanted` |
| Add a recent (post-2015) glacier outline from a peer-reviewed inventory | `help wanted` |
| Confirm and cite the primary papers behind GLIMS submissions 566 and 834 | `good first issue` |
| Add an alpine lake layer (for example Gangabal) | `help wanted` |
| Keyboard access to map features (list of glaciers as a table) | `help wanted` |
| Add a GFC tree cover gain note or layer | `help wanted` |
| Automated accessibility test (axe) in CI | `good first issue` |
