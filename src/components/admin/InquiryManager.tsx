"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { inquiryLabel, inquiryStatuses } from "@/lib/content-admin";
import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export function InquiryManager({
  id,
  name,
  email,
  status,
  notes,
}: {
  id: string;
  name: string;
  email: string;
  status: string;
  notes: string;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [noteText, setNoteText] = useState(notes);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function save(patch: Record<string, unknown>, success: string) {
    setBusy(true);
    setMessage(null);

    const { data, error } = await createClient()
      .from("inquiries")
      .update(patch)
      .eq("id", id)
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      setMessage({
        type: "error",
        text: error ? `Could not save: ${error.message}` : "Nothing was saved.",
      });
      return false;
    }

    setMessage({ type: "ok", text: success });
    router.refresh();
    return true;
  }

  async function changeStatus(next: string) {
    if (next === current) return;
    if (await save({ status: next }, `Marked as ${inquiryLabel(next).toLowerCase()}.`)) {
      setCurrent(next);
    }
  }

  async function remove() {
    setBusy(true);
    const { data, error } = await createClient()
      .from("inquiries")
      .delete()
      .eq("id", id)
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      setMessage({
        type: "error",
        text: error ? `Could not delete: ${error.message}` : "Could not delete.",
      });
      return;
    }
    router.refresh();
  }

  const mailto = `mailto:${email}?subject=${encodeURIComponent("Re: your message to Apexgrowth")}`;

  return (
    <div className="flex flex-col gap-4 border-t border-border pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={mailto}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-white/85"
        >
          <Mail className="h-4 w-4" /> Reply to {name.split(" ")[0]}
        </a>
        <Button
          size="sm"
          variant="secondary"
          disabled={busy || current === "read"}
          onClick={() => changeStatus("read")}
        >
          Mark read
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={busy || current === "replied"}
          onClick={() => changeStatus("replied")}
        >
          Mark replied
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={busy || current === "archived"}
          onClick={() => changeStatus("archived")}
        >
          Archive
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`status-${id}`} className="text-sm font-medium">
          Status
        </label>
        <select
          id={`status-${id}`}
          value={current}
          disabled={busy}
          onChange={(e) => changeStatus(e.target.value)}
          className={cn(fieldClass, "sm:w-60 [color-scheme:dark]")}
        >
          {inquiryStatuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`notes-${id}`} className="text-sm font-medium">
          Internal notes
        </label>
        <textarea
          id={`notes-${id}`}
          rows={3}
          maxLength={2000}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Only you can see these notes."
          className={fieldClass}
        />
        <div>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => save({ internal_notes: noteText.trim() || null }, "Notes saved.")}
          >
            Save notes
          </Button>
        </div>
      </div>

      {message && (
        <p
          role="status"
          className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
        >
          {message.text}
        </p>
      )}

      <div>
        {!confirmDelete ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
            className="text-danger hover:text-danger"
          >
            <Trash2 className="h-4 w-4" /> Delete message
          </Button>
        ) : (
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Delete this message permanently?</span>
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
        )}
      </div>
    </div>
  );
}