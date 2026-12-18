"use client";

import { useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const field =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-white/40 focus:outline-none";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ contactEmail }: { contactEmail: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const trap = String(data.get("company") ?? "").trim();

    // Hidden field only bots fill in: pretend it worked
    if (trap) {
      setSentTo(email || "you");
      return;
    }

    const next: Errors = {};
    if (name.length < 2 || name.length > 100) next.name = "Please enter your name.";
    if (!EMAIL_RE.test(email) || email.length > 254)
      next.email = "Please enter a valid email address.";
    if (message.length < 10) next.message = "Please write at least 10 characters.";
    else if (message.length > 2000) next.message = "Please keep your message under 2000 characters.";

    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const { error } = await createClient().rpc("submit_inquiry", {
      p_name: name,
      p_email: email,
      p_message: message,
    });
    setBusy(false);

    if (error) {
      setSubmitError(
        error.message.includes("too_many_requests")
          ? "You have sent several messages recently. Please wait a while before sending another."
          : `We could not send your message right now. Please try again, or email us at ${contactEmail}.`
      );
      return;
    }

    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <CircleCheck className="h-10 w-10" />
        <h2 className="text-xl font-semibold">Message received</h2>
        <p className="max-w-sm text-sm text-muted">
          Thank you. We saved your message and will reply to {sentTo}.
        </p>
        <Button type="button" variant="secondary" onClick={() => setSentTo(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          className={field}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && (
          <p id="name-error" role="alert" className="text-xs text-danger">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={field}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <p id="email-error" role="alert" className="text-xs text-danger">
            {errors.email}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={2000}
          placeholder="Tell us about your project or question"
          className={field}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {errors.message && (
          <p id="message-error" role="alert" className="text-xs text-danger">
            {errors.message}
          </p>
        )}
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-danger">
          {submitError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">
        {busy ? "Sending..." : "Send Message"} <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}