// MapLibre draws the map on a background thread (a "web worker") that the
// browser must load as its own file. This copies that file from node_modules
// into /public so it is served from our own site. Runs before dev and build.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/vendor/maplibre-gl-worker.mjs");
