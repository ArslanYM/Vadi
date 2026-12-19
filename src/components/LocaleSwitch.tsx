"use client";

import { usePathname } from "next/navigation";
import { localeInfo, locales, type Locale } from "@/i18n/config";

/** Links to the same page in each other language. */
export function LocaleSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}/`;

  return (
    <ul aria-label={label} className="flex shrink-0 items-center rounded-full border border-line bg-surface p-0.5 text-sm">
      {locales.map((option) => {
        const active = option === locale;
        const href = pathname.replace(/^\/[^/]+/, `/${option}`);
        return (
          <li key={option}>
            {/* A plain link (full page load) so that <html lang/dir> and fonts switch cleanly. */}
            <a
              href={href}
              lang={option}
              hrefLang={option}
              aria-current={active ? "true" : undefined}
              className={`inline-flex min-h-9 items-center rounded-full px-3 ${
                active ? "bg-ink text-paper" : "text-muted hover:text-ink"
              } ${option === "ur" ? "[font-family:var(--font-naskh),sans-serif]" : "[font-family:var(--font-schibsted),sans-serif]"}`}
            >
              {localeInfo[option].name}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
