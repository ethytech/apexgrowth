import Link from "next/link";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "text", label: "Site text", href: "/admin/content" },
  { id: "faqs", label: "FAQs", href: "/admin/content/faqs" },
  { id: "testimonials", label: "Testimonials", href: "/admin/content/testimonials" },
] as const;

export function ContentTabs({ active }: { active: "text" | "faqs" | "testimonials" }) {
  return (
    <nav aria-label="Content sections" className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <Link
          key={t.id}
          href={t.href}
          aria-current={t.id === active ? "page" : undefined}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm",
            t.id === active
              ? "border-white/40 bg-card-hover"
              : "border-border text-muted hover:text-foreground"
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}