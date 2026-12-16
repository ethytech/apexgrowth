import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function OptionCard({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "relative flex flex-col gap-3 rounded-2xl border p-5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        selected
          ? "border-white/60 bg-card-hover"
          : "border-border bg-card hover:border-white/25",
        className
      )}
    >
      {children}
      <span
        className={cn(
          "absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border",
          selected ? "border-foreground bg-foreground text-background" : "border-border"
        )}
      >
        {selected && <Check className="h-3 w-3" />}
      </span>
    </button>
  );
}