import { getSiteContent } from "@/lib/content";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export async function CatalogUnavailable() {
  const { contact } = await getSiteContent();

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Card className="mx-auto max-w-lg p-8 text-center">
          <h2 className="text-lg font-semibold">Services are temporarily unavailable</h2>
          <p className="mt-2 text-sm text-muted">
            We could not load our services right now. Please try again in a moment, or contact
            us at{" "}
            <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
              {contact.email}
            </a>
            .
          </p>
        </Card>
      </Container>
    </section>
  );
}