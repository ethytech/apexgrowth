import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const metadata: Metadata = {
  title: "Book a Service",
  description:
    "Choose a service, pick a package and tell us about your project. Your request is confirmed once we approve it.",
};

export default function BookingPage() {
  return (
    <>
      <PageHeader
        badge="Booking"
        title="Book a Service."
        description="Choose a service, pick a package and tell us about your project. Your request is only confirmed once we approve it."
      />
      <section className="py-12 sm:py-16">
        <Container>
          <Suspense
            fallback={
              <p className="text-center text-sm text-muted">Loading booking form...</p>
            }
          >
            <BookingWizard />
          </Suspense>
        </Container>
      </section>
    </>
  );
}