/** Set by the deploy workflow when the site lives in a sub-folder (GitHub Pages: "/Vadi"). */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const site = {
  name: "Vadi",
  tagline: "Kashmir's environment, measured",
  description:
    "Open maps and charts of forest loss, glaciers, air quality and warming in the Kashmir valley. Every number links to its source.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  repo: "https://github.com/ArslanYM/Vadi",
} as const;

/** Address of a file in /public (datasets, icons), correct under any base path. */
export const asset = (path: string) => `${basePath}${path}`;
export const repoFile = (file: string) => `${site.repo}/blob/main/${file}`;
export const newIssue = (template: string) => `${site.repo}/issues/new?template=${template}`;
