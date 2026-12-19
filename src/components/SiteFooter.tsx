import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  const columns = [
    {
      heading: "Indicators",
      links: [
        { href: "/indicators/forest-loss/", label: "Tree cover loss" },
        { href: "/indicators/glaciers/", label: "Glaciers" },
        { href: "/indicators/air-quality/", label: "Air quality" },
        { href: "/indicators/climate/", label: "Temperature and snow" },
      ],
    },
    {
      heading: "Trust",
      links: [
        { href: "/methodology/", label: "Methodology" },
        { href: "/corrections/", label: "Corrections" },
        { href: "/about/", label: "About and privacy" },
      ],
    },
  ];
  return (
    <footer className="bg-night text-mist">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <span className="font-display text-3xl text-snow">Vadi</span>
          </p>
          <p className="mt-4 max-w-xs text-sm">
            A non-profit, volunteer-built record of how Kashmir&apos;s land, ice and air are changing. No ads, no
            tracking, no accounts.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.heading}>
            <h2 className="text-sm font-semibold text-snow">{column.heading}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="underline-offset-4 hover:text-snow hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="text-sm font-semibold text-snow">Open source</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={site.repo} className="underline-offset-4 hover:text-snow hover:underline">
                Code on GitHub
              </a>
            </li>
            <li>
              <a href={`${site.repo}/blob/main/CONTRIBUTING.md`} className="underline-offset-4 hover:text-snow hover:underline">
                How to contribute
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1200px] px-5 py-5 text-xs sm:px-8">
          Code: MIT. Text and data: CC BY 4.0. Map data © OpenStreetMap contributors, served by OpenFreeMap. Sources for
          every dataset are listed on its page.
        </p>
      </div>
    </footer>
  );
}
