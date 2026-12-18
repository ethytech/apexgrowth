export const inquiryStatuses = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
] as const;

export function inquiryLabel(value: string) {
  return inquiryStatuses.find((s) => s.value === value)?.label ?? value;
}

export const inquiryStyles: Record<string, string> = {
  new: "border-white/30 bg-white/10 text-foreground",
  read: "border-border bg-card text-muted",
  replied: "border-success/40 bg-success/10 text-success",
  archived: "border-border bg-card text-muted",
};

export const portfolioTypes = ["Concept", "Client project", "Own project"] as const;