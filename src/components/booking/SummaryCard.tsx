import { getSelection } from "@/lib/booking";
import type { BookingForm } from "@/types/booking";
import { Card } from "@/components/ui/Card";
import { useCatalog } from "./CatalogContext";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

export function SummaryCard({
  form,
  compact,
}: {
  form: BookingForm;
  compact?: boolean;
}) {
const catalog = useCatalog();
const { service, plan, duration, price } = getSelection(form, catalog);

  if (compact) {
    if (!service) return null;
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <span className="min-w-0 truncate text-muted">
          {[service.name, plan?.name, duration].filter(Boolean).join(" · ")}
        </span>
        <span className="shrink-0 font-medium">{price ? price.display : "--"}</span>
      </div>
    );
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <p className="font-medium">Booking summary</p>
      {service ? (
        <dl className="flex flex-col gap-3 text-sm">
          <Row label="Service" value={service.name} />
          <Row label="Package" value={plan?.name ?? "Not chosen yet"} />
          <Row label="Duration" value={duration || "Not chosen yet"} />
        </dl>
      ) : (
        <p className="text-sm text-muted">Your selection will appear here.</p>
      )}
      <div className="border-t border-border pt-4">
        <div className="flex items-end justify-between">
          <span className="text-sm text-muted">Total</span>
          <span className="text-2xl font-semibold">{price ? price.display : "--"}</span>
        </div>
        {price?.note && <p className="mt-1 text-xs text-muted">{price.note}</p>}
      </div>
      <p className="text-xs text-muted">
        All prices in USD. Your booking is not confirmed until we review and approve it.
      </p>
    </Card>
  );
}