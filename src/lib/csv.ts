/** Minimal CSV reader for our own pipeline outputs (no quoted fields). */
export function parseCsv(text: string): Record<string, string>[] {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  const header = headerLine.split(",");
  return lines
    .filter((line) => line.length > 0)
    .map((line) => {
      const cells = line.split(",");
      return Object.fromEntries(header.map((key, index) => [key, cells[index] ?? ""]));
    });
}
