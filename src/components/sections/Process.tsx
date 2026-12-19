import type { TitleText } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerList, StaggerListItem } from "@/components/motion/Stagger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Process({
  title,
  description,
  steps,
}: {
  title: string;
  description: string;
  steps: TitleText[];
}) {
  if (steps.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal>
          <SectionHeading badge="How It Works" title={title} description={description} />
        </Reveal>
        <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <StaggerListItem
              key={s.title}
              className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors duration-300 hover:border-white/25"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-sm font-medium">
                {i + 1}
              </span>
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="text-sm text-muted">{s.text}</p>
              </div>
            </StaggerListItem>
          ))}
        </StaggerList>
      </Container>
    </section>
  );
}