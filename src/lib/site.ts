export const site = {
  name: "Vadi",
  nameUrdu: "وادی",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  repo: "https://github.com/ArslanYM/Vadi",
  region: "ganderbal",
} as const;

export const repoFile = (file: string) => `${site.repo}/blob/main/${file}`;
export const newIssue = (template: string) => `${site.repo}/issues/new?template=${template}`;
