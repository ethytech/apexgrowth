export type Cell = string | number | boolean | null | undefined;

function escapeCell(value: Cell): string {
  if (value === null || value === undefined) return "";

  let text = typeof value === "string" ? value : String(value);

  // Stop spreadsheet formulas in text that a customer typed
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    text = `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toCsv(header: string[], rows: Cell[][]) {
  const lines = [header, ...rows].map((row) => row.map(escapeCell).join(","));
  // The BOM makes Excel read accents and non-Latin letters correctly
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}