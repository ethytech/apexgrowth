"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-5 py-24 text-center">
      <p className="text-sm text-muted">Something went wrong</p>
      <h1 className="text-silver text-4xl font-semibold tracking-tight sm:text-5xl">
        We hit a problem.
      </h1>
      <p className="max-w-md text-muted">
        Please try again. If it keeps happening, contact us and mention the reference below.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="secondary">
          Back to home
        </Button>
      </div>
      {error.digest && <p className="font-mono text-xs text-muted">Reference: {error.digest}</p>}
    </Container>
  );
}