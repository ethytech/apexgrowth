"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type TestimonialData = {
  id: string;
  authorName: string;
  authorRole: string;
  quote: string;
  confirmed: boolean;
  published: boolean;
};

export function TestimonialForm({
  testimonial,
  nextSort,
}: {
  testimonial?: TestimonialData;
  nextSort?: number;
}) {
  const router = useRouter();
  const idp = testimonial ? `t-${testimonial.id}` : "t-new";

  const [authorName, setAuthorName] = useState(testimonial?.authorName ?? "");
  const [authorRole, setAuthorRole] = useState(testimonial?.authorRole ?? "");
  const [quote, setQuote] = useState(testimonial?.quote ?? "");
  const [confirmed, setConfirmed] = useState(testimonial?.confirmed ?? false);
  const [published, setPublished] = useState(testimonial?.published ?? false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function fail(text: string) {
    setMessage({ type: "error", text });
  }

  function dbMessage(error: { code?: string; message: string }) {
    if (error.code === "23514")
      return "To publish a testimonial you must confirm that it is real feedback from a real client.";
    return `Could not save: ${error.message}`;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const name = authorName.trim();
    const role = authorRole.trim();
    const text = quote.trim();

    if (name.length < 2 || name.length > 100) return fail("The client name must be 2 to 100 characters.");
    if (role.length > 100) return fail("The role can be up to 100 characters.");
    if (text.length < 10 || text.length > 600) return fail("The feedback must be 10 to 600 characters.");
    if (published && !confirmed)
      return fail("Tick the confirmation box before publishing. Only real feedback can be shown.");

    const payload = {
      author_name: name,
      author_role: role || null,
      quote: text,
      confirmed_real: confirmed,
      is_published: published,
    };

    setBusy(true);
    const supabase = createClient();

    if (testimonial) {
      const { data, error } = await supabase
        .from("testimonials")
        .update(payload)
        .eq("id", testimonial.id)
        .select("id");
      setBusy(false);

      if (error || !data || data.length === 0)
        return fail(error ? dbMessage(error) : "Nothing was saved.");
      setMessage({ type: "ok", text: "Testimonial saved." });
      router.refresh();
      return;
    }

    const { data, error } = await supabase
      .from("testimonials")
      .insert({ ...payload, sort_order: nextSort ?? 0 })
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0)
      return fail(error ? dbMessage(error) : "Nothing was saved.");

    setAuthorName("");
    setAuthorRole("");
    setQuote("");
    setConfirmed(false);
    setPublished(false);
    setMessage({ type: "ok", text: "Testimonial added." });
    router.refresh();
  }

  async function remove() {
    if (!testimonial) return;
    setBusy(true);
    const { data, error } = await createClient()
      .from("testimonials")
      .delete()
      .eq("id", testimonial.id)
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      fail(error ? `Could not delete: ${error.message}` : "Could not delete.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${idp}-name`} label="Client name">
          <input
            id={`${idp}-name`}
            maxLength={100}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field id={`${idp}-role`} label="Role or business" optional>
          <input
            id={`${idp}-role`}
            maxLength={100}
            value={authorRole}
            onChange={(e) => setAuthorRole(e.target.value)}
            placeholder="For example: Owner, Mary Nail Salon"
            className={fieldClass}
          />
        </Field>
      </div>

      <Field
        id={`${idp}-quote`}
        label="Their feedback"
        hint="Use their own words. Do not rewrite it to sound better."
      >
        <textarea
          id={`${idp}-quote`}
          rows={4}
          maxLength={600}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          className={fieldClass}
        />
      </Field>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-white"
        />
        <span>
          This is genuine feedback from a real client, and I have their permission to publish
          it.
        </span>
      </label>

      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="h-4 w-4 accent-white"
        />
        Published (visible on the website)
      </label>

      {message && (
        <p
          role="status"
          className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
        >
          {message.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : testimonial ? "Save testimonial" : "Add testimonial"}
        </Button>

        {testimonial &&
          (!confirmDelete ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="text-danger hover:text-danger"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          ) : (
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Delete this testimonial?</span>
              <button
                type="button"
                disabled={busy}
                onClick={remove}
                className="rounded-full bg-danger px-3 py-1 font-medium text-background disabled:opacity-50"
              >
                Yes
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-border px-3 py-1"
              >
                No
              </button>
            </span>
          ))}
      </div>
    </form>
  );
}