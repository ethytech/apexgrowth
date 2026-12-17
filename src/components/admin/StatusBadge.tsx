import { cn } from "@/lib/utils";
import { paymentLabel, paymentStyles, statusLabel, statusStyles } from "@/lib/admin";

export function StatusBadge({
  status,
  kind = "booking",
}: {
  status: string;
  kind?: "booking" | "payment";
}) {
  const label = kind === "payment" ? paymentLabel(status) : statusLabel(status);
  const styles = kind === "payment" ? paymentStyles : statusStyles;

  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status] ?? "border-border text-muted"
      )}
    >
      {label}
    </span>
  );
}