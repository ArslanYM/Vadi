# Deployment (free)

`npm run build` writes the whole site to `out/`. Any static host can serve it.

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
