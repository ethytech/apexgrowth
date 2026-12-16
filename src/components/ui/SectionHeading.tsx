import { cn } from "@/lib/utils";
import { Badge } from "./Badge";

export function SectionHeading({
  badge,
  title,
  description,
  align = "left",
}: {
  badge?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center"
      )}
    >
      {badge && <Badge>{badge}</Badge>}
      <h2 className="text-silver text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="max-w-xl text-base text-muted">{description}</p>
      )}
    </div>
  );
}