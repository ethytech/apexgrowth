"use client";

import { useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export const IMAGE_BUCKET = "site-images";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Saved = { url: string | null; path: string | null };

export function ImageUploader({
  label,
  folder,
  imageUrl,
  imagePath,
  onSave,
}: {
  label: string;
  folder: string;
  imageUrl: string | null;
  imagePath: string | null;
  // Saves the new image details. Returns an error message, or null when saved.
  onSave: (next: Saved) => Promise<string | null>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState<Saved>({ url: imageUrl, path: imagePath });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const ext = TYPES[file.type];
    if (!ext) {
      setMessage({ type: "error", text: "Use a JPG, PNG or WebP image." });
      return;
    }
    if (file.size > MAX_BYTES) {
      setMessage({ type: "error", text: "The image must be 5 MB or smaller." });
      return;
    }

    setBusy(true);
    setMessage(null);

    const supabase = createClient();
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });

    if (uploadError) {
      setBusy(false);
      setMessage({ type: "error", text: `Upload failed: ${uploadError.message}` });
      return;
    }

    const url = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
    const saveError = await onSave({ url, path });

    if (saveError) {
      await supabase.storage.from(IMAGE_BUCKET).remove([path]);
      setBusy(false);
      setMessage({ type: "error", text: saveError });
      return;
    }

    if (current.path) await supabase.storage.from(IMAGE_BUCKET).remove([current.path]);
    setCurrent({ url, path });
    setBusy(false);
    setMessage({ type: "ok", text: "Image saved." });
  }

  async function removeImage() {
    setBusy(true);
    setMessage(null);

    const saveError = await onSave({ url: null, path: null });
    if (saveError) {
      setBusy(false);
      setMessage({ type: "error", text: saveError });
      return;
    }

    if (current.path) {
      await createClient().storage.from(IMAGE_BUCKET).remove([current.path]);
    }
    setCurrent({ url: null, path: null });
    setBusy(false);
    setMessage({ type: "ok", text: "Image removed." });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">{label}</p>

      {current.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={current.url}
          alt=""
          className="h-40 w-full rounded-xl border border-border object-cover sm:w-72"
        />
      ) : (
        <div className="flex h-40 w-full items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted sm:w-72">
          No image
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onFile}
        className="hidden"
        aria-label={label}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-4 w-4" /> {busy ? "Working..." : current.url ? "Replace image" : "Upload image"}
        </Button>
        {current.url && (
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={removeImage}>
            <Trash2 className="h-4 w-4" /> Remove
          </Button>
        )}
      </div>
      <p className="text-xs text-muted">JPG, PNG or WebP, up to 5 MB. Wide images work best.</p>

      {message && (
        <p
          role="status"
          className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}