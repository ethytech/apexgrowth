export const bookingStatuses = [
  { value: "new", label: "New" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "rejected", label: "Rejected" },
] as const;

export const paymentStatuses = [
  { value: "unpaid", label: "Unpaid" },
  { value: "partial", label: "Partially paid" },
  { value: "paid", label: "Paid" },
  { value: "refunded", label: "Refunded" },
] as const;

export const projectStatuses = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "on_hold", label: "On hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export function statusLabel(value?: string) {
  return bookingStatuses.find((s) => s.value === value)?.label ?? value ?? "";
}

export function paymentLabel(value?: string) {
  return paymentStatuses.find((s) => s.value === value)?.label ?? value ?? "";
}

export function projectLabel(value?: string) {
  return projectStatuses.find((s) => s.value === value)?.label ?? value ?? "";
}

export const statusStyles: Record<string, string> = {
  new: "border-white/30 bg-white/10 text-foreground",
  pending: "border-warning/40 bg-warning/10 text-warning",
  approved: "border-success/40 bg-success/10 text-success",
  in_progress: "border-info/40 bg-info/10 text-info",
  completed: "border-border bg-card-hover text-muted",
  cancelled: "border-border bg-card text-muted",
  rejected: "border-danger/40 bg-danger/10 text-danger",
};

export const paymentStyles: Record<string, string> = {
  unpaid: "border-border bg-card text-muted",
  partial: "border-warning/40 bg-warning/10 text-warning",
  paid: "border-success/40 bg-success/10 text-success",
  refunded: "border-info/40 bg-info/10 text-info",
};

export const projectStyles: Record<string, string> = {
  not_started: "border-border bg-card text-muted",
  in_progress: "border-info/40 bg-info/10 text-info",
  on_hold: "border-warning/40 bg-warning/10 text-warning",
  completed: "border-success/40 bg-success/10 text-success",
  cancelled: "border-border bg-card text-muted",
};

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function sanitizeSearch(value: string) {
  return value.replace(/[^\p{L}\p{N}@._\- ]/gu, "").trim();
}

export function isDateString(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

// PostgREST returns a related row as an object, but be safe if it is a list
export function related<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTimeUtc(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
  return `${date}, ${time} UTC`;
}

function paymentKindLabel(kind: string) {
  if (kind === "deposit") return "Deposit";
  if (kind === "refund") return "Refund";
  return "Payment";
}

function contentKind(kind: unknown) {
  switch (String(kind)) {
    case "portfolio":
      return "Portfolio project";
    case "testimonials":
      return "Testimonial";
    case "faqs":
      return "FAQ";
    case "expenses":
      return "Expense";
    case "clients":
      return "Client";
    case "inquiries":
      return "Message";
    case "settings":
      return "Website text";
    default:
      return "Item";
  }
}

export function describeActivity(
  action: string,
  entity: string | null,
  details: Record<string, string | number> | null
) {
  const d = details ?? {};
  const ref = entity ?? "Booking";

  switch (action) {
    case "booking_status_changed":
      return `${ref} status: ${statusLabel(String(d.from))} → ${statusLabel(String(d.to))}`;
    case "booking_payment_changed":
      return `${ref} payment: ${paymentLabel(String(d.from))} → ${paymentLabel(String(d.to))}`;
    case "booking_rescheduled":
      return `${ref} rescheduled to ${d.date ?? ""} ${String(d.time ?? "").slice(0, 5)}`.trim();
    case "booking_deleted":
      return `${ref} deleted`;
    case "payment_recorded":
      return `${paymentKindLabel(String(d.kind))} of ${formatMoney(Number(d.amount))} recorded${entity ? ` for ${entity}` : ""}`;
    case "payment_deleted":
      return `${paymentKindLabel(String(d.kind))} of ${formatMoney(Number(d.amount))} removed${entity ? ` from ${entity}` : ""}`;
        case "content_created":
      return `${contentKind(d.kind)} "${ref}" added`;
    case "content_updated":
      return d.kind === "settings"
        ? `Website text "${ref.replace(/_/g, " ")}" updated`
        : `${contentKind(d.kind)} "${ref}" updated`;
    case "content_deleted":
      return `${contentKind(d.kind)} "${ref}" deleted`;
    case "service_created":
      return `Service "${ref}" created`;
    case "service_deleted":
      return `Service "${ref}" deleted`;
    case "service_active_changed":
      return `Service "${ref}" ${d.to === "active" ? "activated" : "deactivated"}`;
    case "package_created":
      return `Package "${d.service ?? ""} / ${ref}" created`;
    case "package_deleted":
      return `Package "${d.service ?? ""} / ${ref}" deleted`;
    case "package_active_changed":
      return `Package "${d.service ?? ""} / ${ref}" ${d.to === "active" ? "activated" : "deactivated"}`;
    case "package_price_changed":
      return `Price of "${d.service ?? ""} / ${ref}": ${d.from} → ${d.to}`;
    case "export_csv":
      return `Exported ${entity ?? ""} CSV (${d.rows ?? 0} rows)`;
    case "project_created":
      return `Project "${ref}" created`;
    case "project_status_changed":
      return `Project "${ref}": ${projectLabel(String(d.from))} → ${projectLabel(String(d.to))}`;
    default:
      return action.replace(/_/g, " ");
  }
}