# Deployment (free)

`npm run build` writes the whole site to `out/`. Any static host can serve it.

## GitHub Pages (already set up)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.
One-time step: in the repository, open **Settings → Pages** and set **Source** to
**GitHub Actions**. The site then appears at `https://<owner>.github.io/Vadi/`.

The workflow sets `NEXT_PUBLIC_BASE_PATH=/Vadi` because the site lives in a sub-folder there.
With a custom domain, remove that variable and set `NEXT_PUBLIC_SITE_URL` to the domain.

## Cloudflare Pages, Netlify or Vercel

1. Connect the GitHub repository in the host's dashboard.
2. Build command: `npm run build`. Output directory: `out`. Node version: 22.
3. Set the environment variable `NEXT_PUBLIC_SITE_URL` to the public address
   (for example `https://vadi.pages.dev`). It is used for share-preview images.

Each merge to `main` redeploys. Pull requests get preview links.

## Cost

Nothing in Phase 1: hosting is static, map tiles (OpenFreeMap) and terrain tiles (AWS Open Data)
need no key, and fonts are bundled at build time. If traffic grows a lot, consider donating to
OpenFreeMap or self-hosting a regional tile extract (PMTiles) on the same static host.
