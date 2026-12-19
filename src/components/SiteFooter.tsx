import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { site } from "@/lib/site";

export function SiteFooter({ locale, t }: { locale: Locale; t: Messages }) {
  const links = [
    { href: `/${locale}/methodology/`, label: t.nav.methodology },
    { href: `/${locale}/corrections/`, label: t.nav.corrections },
    { href: `/${locale}/about/`, label: t.nav.about },
  ];
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-8 text-sm text-muted sm:px-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-1">
          <p className="text-ink">{t.footer.tagline}</p>
          <p>
            {t.footer.code}. {t.footer.data}.
          </p>
          <p>{t.footer.mapCredit}</p>
        </div>
        <ul className="flex flex-wrap items-start gap-x-6 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="underline-offset-4 hover:text-ink hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <a href={site.repo} className="underline-offset-4 hover:text-ink hover:underline">
              {t.footer.source}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
