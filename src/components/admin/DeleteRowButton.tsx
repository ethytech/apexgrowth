"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function DeleteRowButton({
  table,
  id,
  label,
}: {
  table: "payments" | "expenses";
  id: string;
  label: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");

    const { data, error: deleteError } = await createClient()
      .from(table)
      .delete()
      .eq("id", id)
      .select("id");

    setBusy(false);

    if (deleteError || !data || data.length === 0) {
      setError(deleteError?.message ?? "Could not delete.");
      return;
    }

    setConfirming(false);
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        aria-label={`Delete ${label}`}
        onClick={() => setConfirming(true)}
        className="rounded-full p-2 text-muted transition-colors hover:text-danger"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    );
  }

  return (
    <span className="flex flex-wrap items-center justify-end gap-2 text-xs">
      <span className="text-muted">Delete?</span>
      <button
        type="button"
        disabled={busy}
        onClick={remove}
        className="rounded-full bg-danger px-3 py-1 font-medium text-background disabled:opacity-50"
      >
        {busy ? "Deleting..." : "Yes"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setConfirming(false);
          setError("");
        }}
        className="rounded-full border border-border px-3 py-1"
      >
        No
      </button>
      {error && (
        <span role="alert" className="w-full text-right text-danger">
          {error}
        </span>
      )}
    </span>
  );
}