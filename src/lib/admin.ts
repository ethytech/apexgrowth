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

export function statusLabel(value?: string) {
  return bookingStatuses.find((s) => s.value === value)?.label ?? value ?? "";
}

export function paymentLabel(value?: string) {
  return paymentStatuses.find((s) => s.value === value)?.label ?? value ?? "";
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

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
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

export function describeActivity(
  action: string,
  entity: string | null,
  details: Record<string, string> | null
) {
  const d = details ?? {};
  const ref = entity ?? "Booking";
  switch (action) {
    case "booking_status_changed":
      return `${ref} status: ${statusLabel(d.from)} → ${statusLabel(d.to)}`;
    case "booking_payment_changed":
      return `${ref} payment: ${paymentLabel(d.from)} → ${paymentLabel(d.to)}`;
    case "booking_rescheduled":
      return `${ref} rescheduled to ${d.date ?? ""} ${(d.time ?? "").slice(0, 5)}`.trim();
    case "booking_deleted":
      return `${ref} deleted`;
    default:
      return action.replace(/_/g, " ");
  }
}