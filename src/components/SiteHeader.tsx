import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { LocaleSwitch } from "./LocaleSwitch";

export function SiteHeader({ locale, t }: { locale: Locale; t: Messages["nav"] }) {
  const links = [
    { href: `/${locale}/`, label: t.map },
    { href: `/${locale}/indicators/forest-loss/`, label: t.forest },
    { href: `/${locale}/indicators/glaciers/`, label: t.glaciers },
    { href: `/${locale}/methodology/`, label: t.methodology },
    { href: `/${locale}/about/`, label: t.about },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-[var(--header-height)] max-w-[1600px] items-center gap-4 px-4 sm:px-6">
        <Link href={`/${locale}/`} aria-label={t.home} className="flex shrink-0 items-baseline gap-2">
          <span className="text-[1.7rem] leading-none font-medium tracking-tight [font-family:var(--font-newsreader),serif]">
            Vadi
          </span>
          <span aria-hidden className="text-lg leading-none text-lake [font-family:var(--font-nastaliq),serif]">
            وادی
          </span>
        </Link>

        {/* One row that scrolls sideways on small screens: no menu button, no JavaScript. */}
        <nav aria-label={t.menu} className="-my-2 min-w-0 flex-1 overflow-x-auto py-2 [scrollbar-width:none]">
          <ul className="flex items-center gap-1 text-[0.95rem] whitespace-nowrap sm:justify-center">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <LocaleSwitch locale={locale} label={t.language} />
      </div>
    </header>
  );
}
