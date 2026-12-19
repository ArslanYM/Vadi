import { expect, it } from "vitest";
import { parseCsv } from "./csv";

it("parses rows into objects keyed by header", () => {
  expect(parseCsv("year,loss_ha\n2001,0.45\n2002,0.89\n")).toEqual([
    { year: "2001", loss_ha: "0.45" },
    { year: "2002", loss_ha: "0.89" },
  ]);
});
