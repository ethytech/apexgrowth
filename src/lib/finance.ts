export const expenseCategories = [
  { value: "software", label: "Software" },
  { value: "advertising", label: "Advertising" },
  { value: "contractor", label: "Contractors" },
  { value: "hosting", label: "Hosting and domains" },
  { value: "equipment", label: "Equipment" },
  { value: "other", label: "Other" },
] as const;

export function expenseCategoryLabel(value: string) {
  return expenseCategories.find((c) => c.value === value)?.label ?? value;
}

export const paymentKinds = [
  { value: "payment", label: "Payment" },
  { value: "deposit", label: "Deposit" },
  { value: "refund", label: "Refund" },
] as const;

export function paymentKindLabel(value: string) {
  return paymentKinds.find((k) => k.value === value)?.label ?? value;
}

export const paymentMethods = [
  "Bank transfer",
  "PayPal",
  "Card",
  "Cash",
  "Mobile money",
  "Other",
];

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

// Refunds count as negative money
export function signedAmount(p: { kind: string; amount: number | string }) {
  return p.kind === "refund" ? -Number(p.amount) : Number(p.amount);
}

export function netOf(rows: { kind: string; amount: number | string }[]) {
  return roundMoney(rows.reduce((sum, p) => sum + signedAmount(p), 0));
}

// Accepts 50, 50.5 or 1,200.50. Returns null if it is not a valid amount.
export function parseAmount(input: string): number | null {
  const value = input.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const n = Number(value);
  if (!(n > 0) || n > 1_000_000) return null;
  return n;
}

export function currentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

export function lastMonths(count: number): string[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1)
    );
    return d.toISOString().slice(0, 7);
  });
}

export function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Weeks start on Monday (UTC)
export function weekStart(dateStr: string) {
  const d = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  const offset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
}

export function lastWeeks(count: number): string[] {
  const start = new Date(`${weekStart(new Date().toISOString())}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() - 7 * (count - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

export function weekLabel(key: string) {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}