"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { serviceCategories, SLUG_RE, slugify } from "@/lib/services-admin";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

const selectClass = cn(fieldClass, "[color-scheme:dark]");

export function ServiceCreateForm({ nextSort }: { nextSort: number }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("social");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function onName(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const title = name.trim();
    const text = summary.trim();

    let problem = "";
    if (title.length < 2 || title.length > 100) problem = "Name must be 2 to 100 characters.";
    else if (slug.length < 2 || slug.length > 50 || !SLUG_RE.test(slug))
      problem = "Web address name: 2 to 50 characters, lowercase letters, numbers and hyphens.";
    else if (text.length > 300) problem = "The short description can be up to 300 characters.";

    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    const { data, error: insertError } = await createClient()
      .from("services")
      .insert({
        slug,
        category,
        name: title,
        summary: text || null,
        billing: category === "website" ? "project" : "weekly",
        sort_order: nextSort,
        is_active: false,
      })
      .select("id");
    setBusy(false);

    if (insertError || !data || data.length === 0) {
      setError(
        insertError?.code === "23505"
          ? "A service with this web address name already exists. Change the name or the web address name."
          : insertError
            ? `Could not save: ${insertError.message}`
            : "Nothing was saved."
      );
      return;
    }

    router.push(`/admin/services/${data[0].id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        New services start as inactive. Add at least one package, then activate the service.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="new-service-name" label="Service name">
          <input
            id="new-service-name"
            value={name}
            onChange={(e) => onName(e.target.value)}
            placeholder="For example: Logo Design"
            className={fieldClass}
          />
        </Field>
        <Field id="new-service-category" label="Category">
          <select
            id="new-service-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={selectClass}
          >
            {serviceCategories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        id="new-service-slug"
        label="Web address name"
        hint="Used in booking links. It cannot be changed later."
      >
        <input
          id="new-service-slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase());
          }}
          className={fieldClass}
        />
      </Field>

      <Field id="new-service-summary" label="Short description" optional>
        <input
          id="new-service-summary"
          maxLength={300}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className={fieldClass}
        />
      </Field>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div>
        <Button type="submit" disabled={busy}>
          {busy ? "Creating..." : "Create service"}
        </Button>
      </div>
    </form>
  );
}