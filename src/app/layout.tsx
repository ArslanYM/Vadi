import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Schibsted_Grotesk } from "next/font/google";
import { ServiceWorker } from "@/components/ServiceWorker";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { asset, site } from "@/lib/site";
import "./globals.css";

// Fonts are downloaded at build time and served from our own domain,
// so readers' browsers never contact Google.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const body = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    images: [{ url: asset("/og/home.png"), width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  // The picture in the browser tab. SVG for sharp display, PNG for browsers that need it.
  icons: {
    icon: [
      { url: asset("/icons/icon.svg"), type: "image/svg+xml" },
      { url: asset("/icons/favicon-48.png"), type: "image/png", sizes: "48x48" },
    ],
    shortcut: asset("/icons/favicon-48.png"),
    apple: asset("/icons/apple-touch-icon.png"),
  },
};

export const viewport: Viewport = { themeColor: "#0a1512" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${body.variable}`}>
      <body className="flex flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <ServiceWorker />
      </body>
    </html>
  );
}
