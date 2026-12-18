"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { IMAGE_BUCKET } from "./ImageUploader";

export function ServiceDangerZone({
  id,
  name,
  imagePath,
  bookingCount,
  projectCount,
}: {
  id: string;
  name: string;
  imagePath: string | null;
  bookingCount: number;
  projectCount: number;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");

    const supabase = createClient();
    const { data, error: deleteError } = await supabase
      .from("services")
      .delete()
      .eq("id", id)
      .select("id");

    if (deleteError || !data || data.length === 0) {
      setBusy(false);
      setError(deleteError ? `Could not delete: ${deleteError.message}` : "Could not delete.");
      return;
    }

    if (imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([imagePath]);

    router.push("/admin/services");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        Deleting removes the service and all its packages. It is linked to {bookingCount}{" "}
        booking{bookingCount === 1 ? "" : "s"} and {projectCount} project
        {projectCount === 1 ? "" : "s"}. Those records are kept with the service name as it was,
        but they lose the link. To hide a service without losing anything, switch it to
        inactive instead.
      </p>

      {!confirming ? (
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirming(true)}
            className="text-danger hover:text-danger"
          >
            <Trash2 className="h-4 w-4" /> Delete service
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border border-danger/40 bg-danger/10 p-4">
          <p className="text-sm">Delete &quot;{name}&quot; permanently? This cannot be undone.</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={busy}
              onClick={remove}
              className="bg-danger text-background hover:bg-danger/85"
            >
              {busy ? "Deleting..." : "Yes, delete"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              Keep it
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}