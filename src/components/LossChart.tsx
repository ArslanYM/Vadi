"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Props = {
  data: { year: number; lossHa: number }[];
  rtl: boolean;
  tooltip: string; // e.g. "{ha} ha lost"
  label: string;
};

/**
 * Loss per year as a bar chart. One series, one axis, starting at zero.
 * The same numbers are available as a table right below the chart.
 */
export function LossChart({ data, rtl, tooltip, label }: Props) {
  return (
    <div role="img" aria-label={label} dir="ltr" className="h-64 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: rtl ? 0 : 8, bottom: 0, left: rtl ? 8 : 0 }} barCategoryGap="18%">
          <CartesianGrid vertical={false} stroke="#d5dcd7" />
          <XAxis
            dataKey="year"
            reversed={rtl}
            tickLine={false}
            axisLine={{ stroke: "#9aa7a1" }}
            tick={{ fill: "#51605a", fontSize: 12 }}
            interval={3}
          />
          <YAxis
            orientation={rtl ? "right" : "left"}
            width={36}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#51605a", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "rgba(19,36,30,0.06)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as Props["data"][number];
              return (
                <div dir={rtl ? "rtl" : "ltr"} className="rounded-lg bg-ink px-3 py-2 text-sm text-paper shadow-float">
                  <p className="font-semibold">{row.year}</p>
                  <p>{tooltip.replace("{ha}", row.lossHa.toFixed(2))}</p>
                </div>
              );
            }}
          />
          <Bar dataKey="lossHa" fill="#b23a1e" radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
