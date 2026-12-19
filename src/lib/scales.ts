/** Colour scales shared by charts, so the same value always gets the same colour. */

/** Temperature difference from the 1951-1980 average: blue = cooler, red = warmer, grey = same. */
export function anomalyColor(anomaly: number): string {
  const stops: [number, string][] = [
    [-1.2, "#1d4e89"],
    [-0.6, "#5b8fc4"],
    [-0.2, "#b7cde3"],
    [0, "#d9dedb"],
    [0.2, "#f1c2ae"],
    [0.6, "#dc6b4a"],
    [1.2, "#9b1c14"],
  ];
  let best = stops[0];
  for (const stop of stops) if (Math.abs(stop[0] - anomaly) < Math.abs(best[0] - anomaly)) best = stop;
  return best[1];
}

/** Daily PM2.5 bands. Thresholds: WHO 24-hour guideline (15) and India's standard (60). */
export const pm25Bands = [
  { max: 15, color: "#9fd6c2", label: "Within WHO guideline (up to 15)" },
  { max: 35, color: "#f3d58a", label: "15 to 35" },
  { max: 60, color: "#ec9a57", label: "35 to 60" },
  { max: 100, color: "#cf4a32", label: "Above India's standard (60 to 100)" },
  { max: Infinity, color: "#7a1525", label: "Above 100" },
] as const;

export function pm25Color(value: number): string {
  return pm25Bands.find((band) => value <= band.max)!.color;
}
