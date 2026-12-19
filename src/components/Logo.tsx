/**
 * The Vadi mark: two snow peaks whose inner slopes form a "V" (vadi = valley),
 * the sun rising in the gap, and a river running out of it.
 *
 * The same drawing lives in public/icons/icon.svg, which is used for the
 * browser tab and (as PNG copies) the phone app icons. Change both together.
 */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <clipPath id="vadi-mark-clip">
          <rect width="64" height="64" rx="15" />
        </clipPath>
        <linearGradient id="vadi-mark-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a2726" />
          <stop offset="1" stopColor="#15605a" />
        </linearGradient>
      </defs>
      <g clipPath="url(#vadi-mark-clip)">
        <rect width="64" height="64" fill="url(#vadi-mark-sky)" />
        <circle cx="32" cy="24.5" r="10" fill="#f2b632" />
        <path d="M-6 52 17 13 32 40V52Z" fill="#f4f8f5" />
        <path d="M17 13 32 40V52H25.5L20.5 31Z" fill="#c3d5cd" />
        <path d="M70 52 47 13 32 40V52Z" fill="#f4f8f5" />
        <path d="M47 13 32 40V52H38.5L43.5 31Z" fill="#dbe7e1" />
        <rect y="50" width="64" height="14" fill="#0b3532" />
        <path d="M32 39.5c-3.600 4.200 3.400 6.200-.6 11-2.400 2.900-4.600 7-5.400 13.500h13.500c-.5-5-1.200-9.400 1-13 2.600-4.300-6-6.500-8.500-11.500Z" fill="#8fd8ff" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="size-10 rounded-[11px] ring-1 ring-white/15" />
      <span className="font-display text-[1.8rem] leading-none tracking-tight text-snow">Vadi</span>
    </span>
  );
}
