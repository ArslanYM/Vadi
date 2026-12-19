import type { Metadata, Viewport } from "next";
import { Newsreader, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu, Schibsted_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ServiceWorker } from "@/components/ServiceWorker";
import { isLocale, localeInfo, locales } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { ogSize } from "@/lib/og-size";
import { site } from "@/lib/site";
import "../globals.css";

// Fonts are downloaded at build time and served from our own domain,
// so readers' browsers never contact Google.
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted", display: "swap" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-naskh", display: "swap" });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-nastaliq", display: "swap" });

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getMessages(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s | ${site.name}` },
    description: t.meta.description,
    applicationName: site.name,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/`])),
    },
    openGraph: { type: "website", siteName: site.name, locale, images: [{ url: "/og/home.png", ...ogSize }] },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#0d5c5e" };

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);

  return (
    <html
      lang={locale}
      dir={localeInfo[locale].dir}
      className={`${newsreader.variable} ${schibsted.variable} ${naskh.variable} ${nastaliq.variable}`}
    >
      <body className="flex flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-float"
        >
          {t.nav.skip}
        </a>
        <SiteHeader locale={locale} t={t.nav} />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} t={t} />
        <ServiceWorker />
      </body>
    </html>
  );
}
