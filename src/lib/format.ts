import { localeInfo, type Locale } from "@/i18n/config";

export function formatNumber(value: number, locale: Locale, digits = 0): string {
  return new Intl.NumberFormat(localeInfo[locale].numberLocale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** Replace {placeholders} in a translated sentence. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
