import { cn } from "@/lib/utils";
import { paymentKindLabel } from "@/lib/finance";

const styles: Record<string, string> = {
  payment: "border-success/40 bg-success/10 text-success",
  deposit: "border-info/40 bg-info/10 text-info",
  refund: "border-danger/40 bg-danger/10 text-danger",
};

export function PaymentKindBadge({ kind }: { kind: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[kind] ?? "border-border text-muted"
      )}
    >
      {paymentKindLabel(kind)}
    </span>
  );
}