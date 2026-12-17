import { cn } from "@/lib/utils";
import {
  paymentLabel,
  paymentStyles,
  projectLabel,
  projectStyles,
  statusLabel,
  statusStyles,
} from "@/lib/admin";

type Kind = "booking" | "payment" | "project";

export function StatusBadge({
  status,
  kind = "booking",
}: {
  status: string;
  kind?: Kind;
}) {
  const label =
    kind === "payment"
      ? paymentLabel(status)
      : kind === "project"
        ? projectLabel(status)
        : statusLabel(status);

  const styles =
    kind === "payment" ? paymentStyles : kind === "project" ? projectStyles : statusStyles;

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