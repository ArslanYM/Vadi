/**
 * The Vadi mark: two ridgelines meeting in a valley (a "V"), with the sun
 * rising in the gap and a river running out of it.
 * Drawn as SVG so it stays sharp at any size. The same drawing is used for
 * the browser icon (src/app/icon.svg) and the app icons (public/icons).
 */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="13" fill="#0e6a64" />
      <circle cx="24" cy="19" r="6.5" fill="#f2b632" />
      <path d="M4 37 16.5 13.5 24 27.5 31.5 13.5 44 37Z" fill="#eef4f0" />
      <path d="M24 27.5c-2.5 3.5 2.5 5 0 9.5" fill="none" stroke="#0e6a64" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[1.75rem] leading-none tracking-tight text-snow">Vadi</span>
    </span>
  );
}
