import { ImageResponse } from "next/og";
import { loadClimate } from "./data";
import { anomalyColor } from "./scales";

/**
 * Preview image shown when a Vadi link is shared. Drawn at build time from
 * the real data: the stripes are Srinagar's yearly temperatures since 1950.
 */
export function ogImage(title: string, subtitle: string) {
  const { years } = loadClimate();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0a1512", color: "#eef4f0" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 72px 48px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36 }}>
<svg width="68" height="68" viewBox="0 0 64 64">
              <rect width="64" height="64" rx="15" fill="#15605a" />
              <circle cx="32" cy="24.5" r="10" fill="#f2b632" />
              <path d="M-6 52 17 13 32 40V52Z" fill="#f4f8f5" />
              <path d="M17 13 32 40V52H25.5L20.5 31Z" fill="#c3d5cd" />
              <path d="M70 52 47 13 32 40V52Z" fill="#f4f8f5" />
              <path d="M47 13 32 40V52H38.5L43.5 31Z" fill="#dbe7e1" />
              <rect y="50" width="64" height="14" fill="#0b3532" />
            </svg>
            <div style={{ fontWeight: 700, fontSize: 44 }}>Vadi</div>
            <div style={{ color: "#a9bbb4" }}>Kashmir&apos;s environment, measured</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ fontSize: 78, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2, maxWidth: 1040 }}>{title}</div>
            <div style={{ fontSize: 32, color: "#a9bbb4", maxWidth: 1000 }}>{subtitle}</div>
          </div>
        </div>
        <div style={{ display: "flex", height: 110 }}>
          {years.map((year) => (
            <div key={year.year} style={{ flex: 1, background: anomalyColor(year.anomaly) }} />
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
