import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-6",
        hover &&
          "transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-card-hover",
        className
      )}
    >
      {children}
    </div>
  );
}