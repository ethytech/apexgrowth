import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProgressSteps({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <nav aria-label="Booking progress">
      {/* Mobile */}
      <div className="sm:hidden">
        <p className="text-sm text-muted">
          Step {current + 1} of {steps.length}:{" "}
          <span className="text-foreground">{steps[current]}</span>
        </p>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-foreground transition-all duration-300"
            style={{ width: `${((current + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop */}
      <ol className="hidden items-center sm:flex">
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li
              key={label}
              aria-current={active ? "step" : undefined}
              className={cn("flex items-center", i < steps.length - 1 && "flex-1")}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border text-sm",
                    done && "border-foreground bg-foreground text-background",
                    active && "border-foreground text-foreground",
                    !done && !active && "border-border text-muted"
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className={cn("text-sm", active ? "text-foreground" : "text-muted")}>
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <span className={cn("mx-4 h-px flex-1", done ? "bg-foreground" : "bg-border")} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}