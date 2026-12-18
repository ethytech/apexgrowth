"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Kind = "services" | "packages" | "portfolio" | "testimonials" | "faqs";

export function ReorderButtons({
  ids,
  index,
  kind,
  serviceId,
}: {
  ids: string[];
  index: number;
  kind: Kind;
  serviceId?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function move(direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;

    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];

    setBusy(true);
    setError("");

    const supabase = createClient();
    const { error: rpcError } =
      kind === "services"
        ? await supabase.rpc("reorder_services", { p_ids: next })
        : kind === "packages"
          ? await supabase.rpc("reorder_packages", { p_service: serviceId, p_ids: next })
          : await supabase.rpc("reorder_content", { p_table: kind, p_ids: next });

    setBusy(false);

    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    router.refresh();
  }

  const button =
    "rounded-full border border-border p-1.5 text-muted transition-colors hover:text-foreground disabled:opacity-30";

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        aria-label="Move up"
        disabled={busy || index === 0}
        onClick={() => void move(-1)}
        className={button}
      >
        <ChevronUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Move down"
        disabled={busy || index === ids.length - 1}
        onClick={() => void move(1)}
        className={button}
      >
        <ChevronDown className="h-4 w-4" />
      </button>
      {error && (
        <span role="alert" className="max-w-[10rem] text-center text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
}