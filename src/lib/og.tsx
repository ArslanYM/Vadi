import { ImageResponse } from "next/og";
import { loadForest } from "./data";
import { ogSize } from "./og-size";
import { site } from "./site";


/**
 * Preview image shown when a Vadi link is shared. Drawn at build time from
 * the real data: the bars are tree cover loss per year.
 * (English only for now: the image renderer cannot shape Urdu script yet.)
 */
export function ogImage(title: string, subtitle: string) {
  const { years } = loadForest(site.region);
  const max = Math.max(...years.map((entry) => entry.lossHa));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f1f4f1",
          color: "#13241e",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: "#e2a011" }} />
          <div style={{ fontWeight: 700 }}>Vadi</div>
          <div style={{ color: "#51605a" }}>Environmental change in Kashmir, with sources</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#51605a", maxWidth: 980 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
          {years.map((entry) => (
            <div
              key={entry.year}
              style={{
                flex: 1,
                height: Math.max(4, (entry.lossHa / max) * 120),
                background: "#b23a1e",
                borderTopLeftRadius: 5,
                borderTopRightRadius: 5,
              }}
            />
          ))}
        </div>
      </div>
    ),
    ogSize,
  );
}
