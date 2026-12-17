"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function ArchiveButton({ id, archived }: { id: string; archived: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setBusy(true);
    setError("");

    const { data, error: updateError } = await createClient()
      .from("clients")
      .update({ is_archived: !archived })
      .eq("id", id)
      .select("id");

    setBusy(false);

    if (updateError || !data || data.length === 0) {
      setError(updateError?.message ?? "Nothing was saved.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" size="sm" disabled={busy} onClick={toggle}>
        {archived ? (
          <>
            <ArchiveRestore className="h-4 w-4" /> Restore client
          </>
        ) : (
          <>
            <Archive className="h-4 w-4" /> Archive client
          </>
        )}
      </Button>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}