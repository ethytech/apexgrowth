"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { portfolioTypes } from "@/lib/content-admin";
import { SLUG_RE, slugify } from "@/lib/services-admin";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { IMAGE_BUCKET, ImageUploader } from "./ImageUploader";

export type PortfolioData = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  description: string;
  projectType: string;
  published: boolean;
  imageUrl: string | null;
  imagePath: string | null;
};

const selectClass = cn(fieldClass, "[color-scheme:dark]");

export function PortfolioForm({
  item,
  nextSort,
}: {
  item?: PortfolioData;
  nextSort?: number;
}) {
  const router = useRouter();
  const idp = item ? `pf-${item.id}` : "pf-new";

  const [title, setTitle] = useState(item?.title ?? "");
  const [slug, setSlug] = useState(item?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(false);
  const [kind, setKind] = useState(item?.kind ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [projectType, setProjectType] = useState(item?.projectType ?? "Concept");
  const [published, setPublished] = useState(item?.published ?? false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function fail(text: string) {
    setMessage({ type: "error", text });
  }

  function onTitle(value: string) {
    setTitle(value);
    if (!item && !slugTouched) setSlug(slugify(value));
  }

  async function saveImage(next: { url: string | null; path: string | null }) {
    if (!item) return "Save the project first.";
    const { data, error } = await createClient()
      .from("portfolio")
      .update({ image_url: next.url, image_path: next.path })
      .eq("id", item.id)
      .select("id");

    if (error || !data || data.length === 0) {
      return error ? `Could not save: ${error.message}` : "Nothing was saved.";
    }
    router.refresh();
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const name = title.trim();
    const type = kind.trim();
    const text = description.trim();

    if (name.length < 2 || name.length > 100) return fail("The title must be 2 to 100 characters.");
    if (!item && (slug.length < 2 || slug.length > 50 || !SLUG_RE.test(slug)))
      return fail("Web address name: 2 to 50 characters, lowercase letters, numbers and hyphens.");
    if (type.length > 100) return fail("The project type text can be up to 100 characters.");
    if (text.length > 600) return fail("The description can be up to 600 characters.");

    setBusy(true);
    const supabase = createClient();

    if (item) {
      const { data, error } = await supabase
        .from("portfolio")
        .update({
          title: name,
          kind: type || null,
          description: text || null,
          project_type: projectType,
          is_published: published,
        })
        .eq("id", item.id)
        .select("id");
      setBusy(false);

      if (error || !data || data.length === 0)
        return fail(error ? `Could not save: ${error.message}` : "Nothing was saved.");
      setMessage({ type: "ok", text: "Project saved." });
      router.refresh();
      return;
    }

    const { data, error } = await supabase
      .from("portfolio")
      .insert({
        slug,
        title: name,
        kind: type || null,
        description: text || null,
        project_type: projectType,
        is_published: false,
        sort_order: nextSort ?? 0,
      })
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      return fail(
        error?.code === "23505"
          ? "A project with this web address name already exists. Change the title or the web address name."
          : error
            ? `Could not save: ${error.message}`
            : "Nothing was saved."
      );
    }

    router.push(`/admin/portfolio/${data[0].id}`);
    router.refresh();
  }

  async function remove() {
    if (!item) return;
    setBusy(true);
    setMessage(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("portfolio")
      .delete()
      .eq("id", item.id)
      .select("id");

    if (error || !data || data.length === 0) {
      setBusy(false);
      fail(error ? `Could not delete: ${error.message}` : "Could not delete.");
      return;
    }

    if (item.imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([item.imagePath]);

    router.push("/admin/portfolio");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${idp}-title`} label="Project title">
            <input
              id={`${idp}-title`}
              maxLength={100}
              value={title}
              onChange={(e) => onTitle(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field id={`${idp}-type`} label="Label">
            <select
              id={`${idp}-type`}
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className={selectClass}
            >
              {portfolioTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <p className="-mt-2 text-xs text-muted">
          Be honest with the label. Use &quot;Client project&quot; only for work you really did for a
          client. Use &quot;Concept&quot; for designs you made without a client.
        </p>

        {!item && (
          <Field
            id={`${idp}-slug`}
            label="Web address name"
            hint="Used internally. It cannot be changed later."
          >
            <input
              id={`${idp}-slug`}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              className={fieldClass}
            />
          </Field>
        )}

        <Field id={`${idp}-kind`} label="What it is" optional>
          <input
            id={`${idp}-kind`}
            maxLength={100}
            placeholder="For example: Fitness center website"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className={fieldClass}
          />
        </Field>

        <Field id={`${idp}-description`} label="Description" optional>
          <textarea
            id={`${idp}-description`}
            rows={3}
            maxLength={600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={fieldClass}
          />
        </Field>

        {item ? (
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-white"
            />
            <span>
              Published (visible on the website)
              <span className="block text-xs text-muted">
                Add an image first, so the project looks good on the website.
              </span>
            </span>
          </label>
        ) : (
          <p className="text-xs text-muted">
            New projects start unpublished. After you create it, add an image and then publish.
          </p>
        )}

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
            {busy ? "Saving..." : item ? "Save project" : "Create project"}
          </Button>

          {item &&
            (!confirmDelete ? (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
                className="text-danger hover:text-danger"
              >
                <Trash2 className="h-4 w-4" /> Delete project
              </Button>
            ) : (
              <span className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted">Delete permanently?</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={remove}
                  className="rounded-full bg-danger px-3 py-1 font-medium text-background disabled:opacity-50"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full border border-border px-3 py-1"
                >
                  Keep it
                </button>
              </span>
            ))}
        </div>
      </form>

      {item && (
        <div className="border-t border-border pt-6">
          <ImageUploader
            label="Project image"
            folder="portfolio"
            imageUrl={item.imageUrl}
            imagePath={item.imagePath}
            onSave={saveImage}
          />
        </div>
      )}
    </div>
  );
}