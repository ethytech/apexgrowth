import type { Metadata } from "next";
import { Suspense } from "react";
import { bookableCatalog } from "@/lib/catalog";
import { getSiteContent } from "@/lib/content";
import { getPublicCatalog } from "@/lib/public-data";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { CatalogUnavailable } from "@/components/sections/CatalogUnavailable";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Service",
  description:
    "Choose a service, pick a package and tell us about your project. Your request is confirmed once we approve it.",
};

export default async function BookingPage() {
  const [{ catalog, error }, content] = await Promise.all([
    getPublicCatalog(),
    getSiteContent(),
  ]);
  if (error) console.error("Could not load services:", error);
  const bookable = bookableCatalog(catalog);

  return (
    <>
      <PageHeader
        badge="Booking"
        title="Book a Service."
        description="Choose a service, pick a package and tell us about your project. Your request is only confirmed once we approve it."
      />
      {error || bookable.services.length === 0 ? (
        <CatalogUnavailable />
      ) : (
        <section className="py-12 sm:py-16">
          <Container>
            <Suspense
              fallback={
                <p className="text-center text-sm text-muted">Loading booking form...</p>
              }
            >
              <BookingWizard catalog={bookable} contact={content.contact} />
            </Suspense>
          </Container>
        </section>
      )}
    </>
  );
}