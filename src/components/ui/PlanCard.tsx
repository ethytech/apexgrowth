import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

export function PlanCard({
  name,
  price,
  unit,
  note,
  features,
  href,
  cta = "Book Now",
  recommended,
}: {
  name: string;
  price: string;
  unit?: string;
  note?: string;
  features: string[];
  href: string;
  cta?: string;
  recommended?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex h-full flex-col gap-5 rounded-2xl border p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_60px_-28px_rgba(255,255,255,0.18)]",
        recommended
          ? "border-white/40 bg-card-hover"
          : "border-border bg-card hover:border-white/25"
      )}
    >
      {recommended && (
        <span className="absolute right-4 top-4 rounded-full bg-foreground px-2.5 py-0.5 text-xs font-medium text-background">
          Recommended
        </span>
      )}
      <p className="font-medium">{name}</p>
      <div>
        <p className="text-4xl font-semibold">
          {price}
          {unit && <span className="text-sm font-normal text-muted">{unit}</span>}
        </p>
        {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      </div>
      <ul className="flex flex-1 flex-col gap-2.5 text-sm text-muted">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            {f}
          </li>
        ))}
      </ul>
      <Button
        href={href}
        variant={recommended ? "primary" : "secondary"}
        className="w-full"
      >
        {cta} <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}