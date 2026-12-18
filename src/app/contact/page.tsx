import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { getSiteContent } from "@/lib/content";
import { InstagramIcon } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/sections/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Apexgrowth by email or Instagram.",
};

export default async function ContactPage() {
  const { contact } = await getSiteContent();

  return (
    <>
      <PageHeader
        badge="Contact"
        title="Let's Talk."
        description="Have a question or a project in mind? Send us a message."
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-4">
            <a href={`mailto:${contact.email}`}>
              <Card hover className="flex items-center gap-4">
                <Mail className="h-6 w-6" />
                <div className="min-w-0">
                  <p className="text-sm text-muted">Email</p>
                  <p className="break-all font-medium">{contact.email}</p>
                </div>
              </Card>
            </a>
            <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer">
              <Card hover className="flex items-center gap-4">
                <InstagramIcon className="h-6 w-6" />
                <div>
                  <p className="text-sm text-muted">Instagram</p>
                  <p className="font-medium">@{contact.instagramHandle}</p>
                </div>
              </Card>
            </a>
          </div>

          <Card className="p-6 sm:p-8">
            <ContactForm contactEmail={contact.email} />
          </Card>
        </Container>
      </section>
    </>
  );
}