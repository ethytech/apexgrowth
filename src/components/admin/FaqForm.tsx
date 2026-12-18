"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type FaqData = { id: string; question: string; answer: string; published: boolean };

export function FaqForm({ faq, nextSort }: { faq?: FaqData; nextSort?: number }) {
  const router = useRouter();
  const idp = faq ? `faq-${faq.id}` : "faq-new";

  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [published, setPublished] = useState(faq?.published ?? true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function fail(text: string) {
    setMessage({ type: "error", text });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const q = question.trim();
    const a = answer.trim();

    if (q.length < 3 || q.length > 200) return fail("The question must be 3 to 200 characters.");
    if (a.length < 3 || a.length > 2000) return fail("The answer must be 3 to 2000 characters.");

    setBusy(true);
    const supabase = createClient();

    if (faq) {
      const { data, error } = await supabase
        .from("faqs")
        .update({ question: q, answer: a, is_published: published })
        .eq("id", faq.id)
        .select("id");
      setBusy(false);

      if (error || !data || data.length === 0)
        return fail(error ? `Could not save: ${error.message}` : "Nothing was saved.");
      setMessage({ type: "ok", text: "FAQ saved." });
      router.refresh();
      return;
    }

    const { data, error } = await supabase
      .from("faqs")
      .insert({ question: q, answer: a, is_published: published, sort_order: nextSort ?? 0 })
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0)
      return fail(error ? `Could not save: ${error.message}` : "Nothing was saved.");

    setQuestion("");
    setAnswer("");
    setPublished(true);
    setMessage({ type: "ok", text: "FAQ added." });
    router.refresh();
  }

  async function remove() {
    if (!faq) return;
    setBusy(true);
    const { data, error } = await createClient()
      .from("faqs")
      .delete()
      .eq("id", faq.id)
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
      <Field id={`${idp}-q`} label="Question">
        <input
          id={`${idp}-q`}
          maxLength={200}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className={fieldClass}
        />
      </Field>
      <Field id={`${idp}-a`} label="Answer">
        <textarea
          id={`${idp}-a`}
          rows={4}
          maxLength={2000}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className={fieldClass}
        />
      </Field>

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
          {busy ? "Saving..." : faq ? "Save FAQ" : "Add FAQ"}
        </Button>

        {faq &&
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
              <span className="text-muted">Delete this FAQ?</span>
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