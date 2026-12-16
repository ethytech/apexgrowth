import { Badge } from "./Badge";
import { Container } from "./Container";

export function PageHeader({
  badge,
  title,
  description,
}: {
  badge?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.06),transparent_65%)]" />
      <Container className="relative flex flex-col items-center gap-5 py-16 text-center sm:py-24">
        {badge && <Badge>{badge}</Badge>}
        <h1 className="text-silver max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-xl text-base text-muted sm:text-lg">{description}</p>
        )}
      </Container>
    </section>
  );
}