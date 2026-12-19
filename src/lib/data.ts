/**
 * Loads the datasets in /public/data while the site is being built.
 * These functions run on the build machine only (they use the file system),
 * so pages get their numbers baked in and work without JavaScript.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseCsv } from "./csv";

const dataDir = path.join(process.cwd(), "public", "data");
const read = (file: string) => readFileSync(path.join(dataDir, file), "utf8");

export type ForestYear = { year: number; lossHa: number; cumulativeHa: number };

export type ForestMeta = {
  region: string;
  period: { start: number; end: number };
  baseline_year: number;
  district_area_ha: number;
  forest_2000_ha: number;
  total_loss_ha: number;
  total_loss_pct_of_2000_forest: number;
  peak_year: number;
  canopy_threshold_pct: number;
  dataset_version: string;
  pipeline: string;
};

export type GlacierEpoch = {
  label: string;
  glims_submission: number;
  analyst_institution: string;
  outlines: number;
  total_area_km2: number;
};

export type GlacierMeta = {
  region: string;
  epochs: { lia: GlacierEpoch; "2000": GlacierEpoch };
  retrieved: string;
  pipeline: string;
};

export function loadForest(region: string): { meta: ForestMeta; years: ForestYear[] } {
  const meta = JSON.parse(read(`forest-loss/${region}.meta.json`)) as ForestMeta;
  const years = parseCsv(read(`forest-loss/${region}.annual.csv`)).map((row) => ({
    year: Number(row.year),
    lossHa: Number(row.loss_ha),
    cumulativeHa: Number(row.cumulative_loss_ha),
  }));
  return { meta, years };
}

export function loadGlaciers(region: string): { meta: GlacierMeta } {
  return { meta: JSON.parse(read(`glaciers/${region}.meta.json`)) as GlacierMeta };
}
