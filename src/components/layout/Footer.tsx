import Link from "next/link";
import { Mail } from "lucide-react";
import { navLinks, siteConfig } from "@/data/site";
import type { SiteContent } from "@/types/content";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

const footerLinks = [
  ...navLinks.map(({ label, href }) => ({ label, href })),
  { label: "How It Works", href: "/how-it-works" },
  { label: "Book a Service", href: "/booking" },
];

export function Footer({ content }: { content: SiteContent }) {
  const { contact, social } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="py-12">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm text-muted">{siteConfig.tagline}</p>
            <p className="mt-4 text-sm text-muted">{content.footer_description}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm">
            {footerLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="text-muted transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">Get in touch</p>
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
            >
              <Mail className="h-4 w-4" /> {contact.email}
            </a>
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
            >
              <InstagramIcon className="h-4 w-4" /> @{contact.instagramHandle}
            </a>
            {social.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {social.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-border px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>© {year} Apexgrowth. All rights reserved.</p>
          <p>{content.footer_note}</p>
        </div>
      </Container>
    </footer>
  );
}