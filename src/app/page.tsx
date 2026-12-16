import { ArrowRight, Video } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default function Home() {
  return (
    <main className="py-20">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          badge="Design System"
          title="Everything You Need to Grow Online."
          description="Preview of the Apexgrowth buttons, cards and headings."
        />

        <div className="flex flex-wrap gap-3">
          <Button>
            Book a Service <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="secondary">Explore Our Work</Button>
          <Button variant="ghost">Ghost Button</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card hover>
            <Video className="mb-4 h-6 w-6" />
            <h3 className="text-lg font-medium">Video Editing</h3>
            <p className="mt-1 text-sm text-muted">
              Turn ideas into stunning videos.
            </p>
          </Card>
          <Card hover>
            <h3 className="text-lg font-medium">Website Development</h3>
            <p className="mt-1 text-sm text-muted">
              Modern, fast and responsive websites.
            </p>
          </Card>
        </div>
      </Container>
    </main>
  );
}