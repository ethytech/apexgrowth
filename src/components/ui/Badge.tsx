import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
      {children}
    </span>
  );
}