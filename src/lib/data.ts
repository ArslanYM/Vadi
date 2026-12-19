/**
 * Loads the datasets in /public/data while the site is being built.
 * These functions run on the build machine only (they use the file system),
 * so pages get their numbers baked into the HTML.
 *
 * Rule: every figure shown on the site comes through this file. Never type a
 * data value into a page.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseCsv } from "./csv";

const dataDir = path.join(process.cwd(), "public", "data");
const read = (file: string) => readFileSync(path.join(dataDir, file), "utf8");
const json = <T,>(file: string) => JSON.parse(read(file)) as T;

// ---------- Forest ----------
export type ForestYear = { year: number; lossHa: number; cumulativeHa: number };
export type DistrictForest = {
  name: string;
  slug: string;
  area_ha: number;
  forest_2000_ha: number;
  total_loss_ha: number;
  loss_pct_of_2000_forest: number;
  peak_year: number;
};
export type ForestMeta = {
  period: { start: number; end: number };
  area_ha: number;
  forest_2000_ha: number;
  total_loss_ha: number;
  total_loss_pct_of_2000_forest: number;
  peak_year: number;
  canopy_threshold_pct: number;
  dataset_version: string;
  districts: DistrictForest[];
  pipeline: string;
};

export function loadForest() {
  const meta = json<ForestMeta>("forest-loss/meta.json");
  const years: ForestYear[] = parseCsv(read("forest-loss/kashmir.annual.csv")).map((row) => ({
    year: Number(row.year),
    lossHa: Number(row.loss_ha),
    cumulativeHa: Number(row.cumulative_loss_ha),
  }));
  const byDistrict: Record<string, ForestYear[]> = {};
  for (const row of parseCsv(read("forest-loss/districts.annual.csv"))) {
    (byDistrict[row.district] ??= []).push({
      year: Number(row.year),
      lossHa: Number(row.loss_ha),
      cumulativeHa: Number(row.cumulative_loss_ha),
    });
  }
  return { meta, years, byDistrict };
}

// ---------- Glaciers ----------
export type GlacierEpoch = { label: string; glims_submission: number; analyst_institution: string; outlines: number; total_area_km2: number };
export type GlacierMeta = { epochs: { lia: GlacierEpoch; "2000": GlacierEpoch }; retrieved: string; pipeline: string };
export type DistrictGlaciers = { district: string; lia: number; y2000: number; count2000: number };

export function loadGlaciers() {
  const meta = json<GlacierMeta>("glaciers/meta.json");
  const rows = parseCsv(read("glaciers/districts.csv"));
  const names = [...new Set(rows.map((row) => row.district))];
  const districts: DistrictGlaciers[] = names
    .map((district) => {
      const find = (epoch: string) => rows.find((row) => row.district === district && row.epoch === epoch)!;
      return {
        district,
        lia: Number(find("lia").total_area_km2),
        y2000: Number(find("2000").total_area_km2),
        count2000: Number(find("2000").outlines),
      };
    })
    .filter((row) => row.lia > 0 || row.y2000 > 0)
    .sort((a, b) => b.y2000 - a.y2000);
  return { meta, districts };
}

// ---------- Air ----------
export type AirYear = { mean_pm25: number; days: number; days_above_who_15: number; days_above_india_60: number };
export type AirMeta = {
  period: { start: string; end: string };
  kind: string;
  guidelines_ug_m3: { who_24h: number; india_24h: number; who_annual: number; india_annual: number };
  full_years: Record<string, AirYear>;
  mean_by_calendar_month: Record<string, number>;
  cleanest_month: number;
  most_polluted_month: number;
  pipeline: string;
};
export type AirDay = { date: string; pm25: number };
export type AirMonth = { month: string; pm25: number };

export function loadAir() {
  const meta = json<AirMeta>("air/meta.json");
  const days: AirDay[] = parseCsv(read("air/srinagar.pm25.daily.csv")).map((row) => ({ date: row.date, pm25: Number(row.pm25_ug_m3) }));
  const months: AirMonth[] = parseCsv(read("air/srinagar.pm25.monthly.csv")).map((row) => ({ month: row.month, pm25: Number(row.mean_pm25_ug_m3) }));
  return { meta, days, months };
}

// ---------- Climate ----------
export type ClimateYear = { year: number; temp: number; anomaly: number; precip: number; snow: number };
export type ClimateMeta = {
  period: { start: number; end: number };
  kind: string;
  baseline_period: [number, number];
  baseline_mean_temp_c: number;
  recent_period: [number, number];
  recent_mean_temp_c: number;
  recent_anomaly_c: number;
  trend_c_per_decade: number;
  warmest_year: number;
  baseline_snowfall_cm: number;
  recent_snowfall_cm: number;
  pipeline: string;
};

export function loadClimate() {
  const meta = json<ClimateMeta>("climate/meta.json");
  const years: ClimateYear[] = parseCsv(read("climate/srinagar.annual.csv")).map((row) => ({
    year: Number(row.year),
    temp: Number(row.mean_temp_c),
    anomaly: Number(row.temp_anomaly_c),
    precip: Number(row.precipitation_mm),
    snow: Number(row.snowfall_cm),
  }));
  return { meta, years };
}
