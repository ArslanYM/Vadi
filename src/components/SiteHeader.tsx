import Link from "next/link";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Map" },
  { href: "/indicators/forest-loss/", label: "Forests" },
  { href: "/indicators/glaciers/", label: "Glaciers" },
  { href: "/indicators/air-quality/", label: "Air" },
  { href: "/indicators/climate/", label: "Climate" },
  { href: "/methodology/", label: "Method" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night/90 text-snow backdrop-blur-md">
      <div className="mx-auto flex h-[var(--header-height)] max-w-[1600px] items-center gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Vadi home" className="shrink-0">
          <Logo />
        </Link>

        {/* One row that scrolls sideways on small screens: no menu button, no JavaScript. */}
        <nav aria-label="Main" className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="flex items-center gap-0.5 text-[0.95rem] whitespace-nowrap sm:justify-end">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-mist transition-colors hover:bg-white/10 hover:text-snow"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="ps-2">
              <Link
                href="/about/"
                className="inline-flex min-h-10 items-center rounded-full bg-snow px-4 font-medium text-night transition-colors hover:bg-white"
              >
                About
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
