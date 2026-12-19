import { describe, expect, it } from "vitest";
import { parseMapState, serializeMapState } from "./url-state";

const range = { start: 2001, end: 2025 };

describe("parseMapState", () => {
  it("uses the latest year and default layers for an empty URL", () => {
    expect(parseMapState("", range)).toEqual({ year: 2025, layers: ["forest", "ice2000"], district: null });
  });

  it("reads year and layers", () => {
    expect(parseMapState("?y=2012&l=iceLia,forest&d=shopian", range)).toEqual({
      year: 2012,
      layers: ["forest", "iceLia"],
      district: "shopian",
    });
  });

  it("ignores years outside the data range and unknown layers", () => {
    expect(parseMapState("?y=1990&l=forest,nonsense", range)).toEqual({
      year: 2025,
      layers: ["forest"],
      district: null,
    });
  });

  it("allows every layer to be switched off", () => {
    expect(parseMapState("?l=", range).layers).toEqual([]);
  });
});

describe("serializeMapState", () => {
  it("round-trips", () => {
    const state = { year: 2008, layers: ["forest", "iceLia"] as const, district: "kupwara" };
    const text = serializeMapState({ ...state, layers: [...state.layers] });
    expect(text).toBe("y=2008&l=forest,iceLia&d=kupwara");
    expect(parseMapState(`?${text}`, range)).toEqual(state);
  });
});
