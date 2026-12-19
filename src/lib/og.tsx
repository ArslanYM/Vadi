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
            <svg width="64" height="64" viewBox="0 0 48 48">
              <rect width="48" height="48" rx="13" fill="#0e6a64" />
              <circle cx="24" cy="19" r="6.5" fill="#f2b632" />
              <path d="M4 37 16.5 13.5 24 27.5 31.5 13.5 44 37Z" fill="#eef4f0" />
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
