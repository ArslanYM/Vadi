"use client";

import { useEffect, useState } from "react";

type Props = {
  years: { year: number; lossHa: number }[];
  value: number;
  onChange: (year: number) => void;
};

/**
 * The time slider. Its track is a small bar chart of loss per year, so the
 * control itself shows when change happened. Underneath is a normal
 * <input type="range">, which gives keyboard and screen-reader support for free.
 */
export function TimeScrubber({ years, value, onChange }: Props) {
  const [playing, setPlaying] = useState(false);
  const first = years[0].year;
  const last = years[years.length - 1].year;
  const max = Math.max(...years.map((entry) => entry.lossHa), 0.01);
  const position = ((value - first) / (last - first)) * 100;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (value >= last) setPlaying(false);
      else onChange(value + 1);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [playing, value, last, onChange]);

  function togglePlay() {
    if (!playing && value >= last) onChange(first);
    setPlaying(!playing);
  }

  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-3 text-snow sm:gap-4 sm:p-4">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause" : "Play through the years"}
        title={playing ? "Pause" : "Play through the years"}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-snow text-night transition-colors hover:bg-white"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
          {playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M4 2.2v11.6L13.5 8z" />}
        </svg>
      </button>

      <output htmlFor="year-range" className="figure w-[4.3ch] shrink-0 text-center text-[2.1rem] sm:text-[2.6rem]">
        {value}
      </output>

      <div className="relative min-w-0 flex-1">
        <div className="relative h-12 rounded-md has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-saffron">
          <div aria-hidden className="flex h-full items-end gap-[2px]">
            {years.map((entry) => (
              <span
                key={entry.year}
                className={`min-h-[3px] flex-1 rounded-t-[3px] transition-[background-color,height] duration-200 ${
                  entry.year <= value ? "bg-ember" : "bg-white/15"
                }`}
                style={{ height: `${(entry.lossHa / max) * 100}%` }}
              />
            ))}
          </div>
          {/* Marker for the chosen year. */}
          <span
            aria-hidden
            className="pointer-events-none absolute -top-1.5 -bottom-1.5 w-[3px] -translate-x-1/2 rounded-full bg-saffron shadow-[0_0_12px_2px_rgb(242_182_50/0.6)]"
            style={{ left: `calc(${position}% * 0.96 + 2%)` }}
          />
          <input
            id="year-range"
            type="range"
            min={first}
            max={last}
            step={1}
            value={value}
            onChange={(event) => {
              setPlaying(false);
              onChange(Number(event.target.value));
            }}
            aria-label="Year"
            aria-describedby="year-hint"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
        <div aria-hidden className="mt-1.5 flex justify-between text-xs text-mist tabular-nums">
          <span>{first}</span>
          <span className="hidden sm:inline">tree cover lost each year</span>
          <span>{last}</span>
        </div>
        <p id="year-hint" className="sr-only">
          Bars show hectares of tree cover lost each year. Drag, or use the arrow keys.
        </p>
      </div>
    </div>
  );
}
