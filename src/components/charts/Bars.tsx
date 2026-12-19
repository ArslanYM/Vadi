"use client";

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type BarDatum = { label: string; value: number; color?: string };

type Props = {
  data: BarDatum[];
  unit: string; // shown in the tooltip, e.g. "ha"
  ariaLabel: string;
  color?: string;
  digits?: number;
  tickEvery?: number;
  /** Dashed horizontal lines, e.g. a health guideline. */
  references?: { value: number; label: string }[];
};

/**
 * One bar chart for the whole site: one series, one axis, starting at zero.
 * Hover or tap a bar for its exact value. Every page that uses it also offers
 * the same numbers as a table or a CSV download.
 */
export function Bars({ data, unit, ariaLabel, color = "#b23a1e", digits = 1, tickEvery = 4, references = [] }: Props) {
  return (
    <div role="img" aria-label={ariaLabel} className="h-64 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: 0 }} barCategoryGap="16%">
          <CartesianGrid vertical={false} stroke="#d6ddd8" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: "#9aa7a1" }}
            tick={{ fill: "#52625c", fontSize: 12 }}
            interval={tickEvery - 1}
          />
          <YAxis width={40} tickLine={false} axisLine={false} tick={{ fill: "#52625c", fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: "rgba(16,32,27,0.06)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as BarDatum;
              return (
                <div className="rounded-lg bg-ink px-3 py-2 text-sm text-snow shadow-card">
                  <p className="text-mist">{row.label}</p>
                  <p className="font-semibold">
                    {row.value.toFixed(digits)} {unit}
                  </p>
                </div>
              );
            }}
          />
          {references.map((reference) => (
            <ReferenceLine
              key={reference.label}
              y={reference.value}
              stroke="#10201b"
              strokeDasharray="4 4"
              label={{ value: reference.label, position: "insideTopRight", fill: "#10201b", fontSize: 12 }}
            />
          ))}
          <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} isAnimationActive={false}>
            {data.map((row) => (
              <Cell key={row.label} fill={row.color ?? color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
