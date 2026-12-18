"use client";

import { useState } from "react";
import { Check, CircleCheck, Copy, ExternalLink, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildEmailMessage, buildInstagramMessage } from "@/lib/booking";
import type { BookingForm, Channel } from "@/types/booking";
import type { ContactInfo } from "@/types/content";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InstagramIcon } from "@/components/layout/Footer";
import { useCatalog } from "./CatalogContext";
import { fieldClass } from "./Field";

const primaryLink =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <Button type="button" variant="secondary" onClick={copy}>
      {state === "copied" ? (
        <>
          <Check className="h-4 w-4" /> Copied
        </>
      ) : state === "failed" ? (
        "Copy failed. Select the text manually."
      ) : (
        <>
          <Copy className="h-4 w-4" /> {label}
        </>
      )}
    </Button>
  );
}

export function Confirmation({
  form,
  reference,
  contact,
  onReset,
}: {
  form: BookingForm;
  reference: string;
  contact: ContactInfo;
  onReset: () => void;
}) {
  const catalog = useCatalog();
  const [tab, setTab] = useState<Channel>(form.channel === "email" ? "email" : "instagram");

  const instagramMessage = buildInstagramMessage(form, reference, catalog);
  const email = buildEmailMessage(form, reference, catalog);
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(
    email.subject
  )}&body=${encodeURIComponent(email.body)}`;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card className="flex flex-col items-center gap-4 p-8 text-center">
        <CircleCheck className="h-10 w-10" />
        <h2 className="text-silver text-3xl font-semibold tracking-tight">
          Your booking request was received
        </h2>
        <p className="max-w-lg text-sm text-muted">
          We saved your request. Send us the message below so we can reach you quickly. Your
          booking is not confirmed until we review and approve it.
        </p>
        <div className="mt-2 flex flex-col items-center gap-3 rounded-xl border border-border bg-surface px-6 py-4">
          <p className="text-xs uppercase tracking-wider text-muted">Booking reference</p>
          <p className="font-mono text-2xl font-semibold tracking-wider">{reference}</p>
          <CopyButton text={reference} label="Copy reference" />
        </div>
      </Card>

      <Card className="flex flex-col gap-5 p-6 sm:p-8">
        <h3 className="text-lg font-medium">Send your request</h3>

        <div
          role="tablist"
          aria-label="Send method"
          className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-surface p-1"
        >
          {(
            [
              ["instagram", "Instagram DM"],
              ["email", "Email"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                tab === id ? "bg-card-hover text-foreground" : "text-muted hover:text-foreground"
              )}
            >
              {id === "instagram" ? (
                <InstagramIcon className="h-4 w-4" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              {label}
            </button>
          ))}
        </div>

        {tab === "instagram" ? (
          <div className="flex flex-col gap-4" role="tabpanel">
            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-muted">
              <li>Copy the message below.</li>
              <li>Open our Instagram profile.</li>
              <li>Paste it into a direct message and send it.</li>
            </ol>
            <textarea
              readOnly
              rows={10}
              value={instagramMessage}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Instagram message"
              className={cn(fieldClass, "resize-none font-mono text-xs leading-relaxed")}
            />
            <div className="flex flex-wrap gap-3">
              <CopyButton text={instagramMessage} label="Copy message" />
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryLink}
              >
                Open @{contact.instagramHandle} <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4" role="tabpanel">
            <p className="text-sm text-muted">
              This opens your email app with the message ready to send to {contact.email}.
            </p>
            <input
              readOnly
              value={email.subject}
              aria-label="Email subject"
              onFocus={(e) => e.currentTarget.select()}
              className={cn(fieldClass, "font-mono text-xs")}
            />
            <textarea
              readOnly
              rows={14}
              value={email.body}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Email body"
              className={cn(fieldClass, "resize-none font-mono text-xs leading-relaxed")}
            />
            <div className="flex flex-wrap gap-3">
              <a href={mailto} className={primaryLink}>
                Open in email app <Mail className="h-4 w-4" />
              </a>
              <CopyButton
                text={`Subject: ${email.subject}\n\n${email.body}`}
                label="Copy email text"
              />
            </div>
            <p className="text-xs text-muted">
              If nothing opens, copy the text and email it to {contact.email}.
            </p>
          </div>
        )}
      </Card>

      <Card className="bg-surface">
        <p className="mb-3 text-sm font-medium">What happens next</p>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-muted">
          <li>
            Your request is saved with us. Sending the message above helps us reply faster.
          </li>
          <li>We review it and reply on the channel you chose.</li>
          <li>
            Your booking is confirmed only after we approve it. Payment details are agreed
            before any work begins.
          </li>
        </ol>
      </Card>

      <div className="flex justify-center">
        <Button type="button" variant="ghost" onClick={onReset}>
          Start a new booking
        </Button>
      </div>
    </div>
  );
}