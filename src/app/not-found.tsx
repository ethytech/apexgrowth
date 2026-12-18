import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-5 py-24 text-center">
      <p className="text-sm text-muted">Error 404</p>
      <h1 className="text-silver text-4xl font-semibold tracking-tight sm:text-5xl">
        This page does not exist.
      </h1>
      <p className="max-w-md text-muted">
        The page may have moved, or the link may be wrong. Try the home page or book a
        service.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button href="/">Back to home</Button>
        <Button href="/booking" variant="secondary">
          Book a Service
        </Button>
      </div>
    </Container>
  );
}