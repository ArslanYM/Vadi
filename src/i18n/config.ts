/**
 * Languages the site is published in.
 * To add one: add it here, then add a file in ./messages (see docs/adding-a-language.md).
 */
export const locales = ["en", "ur"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeInfo: Record<Locale, { name: string; dir: "ltr" | "rtl"; numberLocale: string }> = {
  en: { name: "English", dir: "ltr", numberLocale: "en-IN" },
  // Latin digits in Urdu too: they are what Urdu news sites and textbooks use for data.
  ur: { name: "اردو", dir: "rtl", numberLocale: "en-IN" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
