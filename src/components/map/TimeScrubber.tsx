"use client";

import { useEffect, useState } from "react";

type Props = {
  years: { year: number; lossHa: number }[];
  value: number;
  onChange: (year: number) => void;
  labels: { year: string; hint: string; play: string; pause: string };
};

/**
 * The time slider. Its track is a small bar chart of loss per year, so the
 * control itself shows when change happened. Underneath is a normal
 * <input type="range">, which gives keyboard and screen-reader support for free.
 */
export function TimeScrubber({ years, value, onChange, labels }: Props) {
  const [playing, setPlaying] = useState(false);
  const first = years[0].year;
  const last = years[years.length - 1].year;
  const max = Math.max(...years.map((entry) => entry.lossHa));
  const position = ((value - first) / (last - first)) * 100;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (value >= last) setPlaying(false);
      else onChange(value + 1);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [playing, value, last, onChange]);

  function togglePlay() {
    if (!playing && value >= last) onChange(first);
    setPlaying(!playing);
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface/95 p-3 shadow-float backdrop-blur-md sm:gap-4 sm:p-4">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? labels.pause : labels.play}
        title={playing ? labels.pause : labels.play}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-lake-deep"
      >
        <svg viewBox="0 0 16 16" className="size-4 rtl:-scale-x-100" fill="currentColor" aria-hidden>
          {playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M4 2.2v11.6L13.5 8z" />}
        </svg>
      </button>

      <output htmlFor="year-range" className="numeral w-[4.2ch] shrink-0 text-center text-[2rem] font-medium sm:text-[2.5rem]">
        {value}
      </output>

      <div className="relative min-w-0 flex-1">
        <div className="relative h-12 rounded-md has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-saffron">
          <div aria-hidden className="flex h-full items-end gap-[2px]">
            {years.map((entry) => (
              <span
                key={entry.year}
                className={`min-h-[3px] flex-1 rounded-t-[3px] transition-colors duration-150 ${
                  entry.year <= value ? "bg-chinar" : "bg-line"
                }`}
                style={{ height: `${(entry.lossHa / max) * 100}%` }}
              />
            ))}
          </div>
          {/* Marker for the chosen year. */}
          <span
            aria-hidden
            className="pointer-events-none absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 rounded-full bg-saffron shadow-[0_0_0_2px_#fff] rtl:translate-x-1/2"
            style={{ insetInlineStart: `calc(${position}% * 0.96 + 2%)` }}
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
            aria-label={labels.year}
            aria-describedby="year-hint"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
        <div aria-hidden className="numeral mt-1.5 flex justify-between text-xs text-muted">
          <span>{first}</span>
          <span>{last}</span>
        </div>
        <p id="year-hint" className="sr-only">
          {labels.hint}
        </p>
      </div>
    </div>
  );
}
