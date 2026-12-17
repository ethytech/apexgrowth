"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { linesToArray, serviceCategories } from "@/lib/services-admin";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "./ImageUploader";

export type ServiceData = {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  terms: string;
  active: boolean;
  imageUrl: string | null;
  imagePath: string | null;
  packageCount: number;
};

const selectClass = cn(fieldClass, "[color-scheme:dark]");

export function ServiceForm({ service }: { service: ServiceData }) {
  const router = useRouter();
  const [name, setName] = useState(service.name);
  const [category, setCategory] = useState(service.category);
  const [summary, setSummary] = useState(service.summary);
  const [description, setDescription] = useState(service.description);
  const [terms, setTerms] = useState(service.terms);
  const [active, setActive] = useState(service.active);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function saveImage(next: { url: string | null; path: string | null }) {
    const { data, error } = await createClient()
      .from("services")
      .update({ image_url: next.url, image_path: next.path })
      .eq("id", service.id)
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

    const title = name.trim();
    const short = summary.trim();
    const long = description.trim();
    const termList = linesToArray(terms);

    let problem = "";
    if (title.length < 2 || title.length > 100) problem = "Name must be 2 to 100 characters.";
    else if (short.length > 300) problem = "The short description can be up to 300 characters.";
    else if (long.length > 2000) problem = "The long description can be up to 2000 characters.";
    else if (termList.length > 10) problem = "You can add up to 10 notes.";
    else if (termList.some((t) => t.length > 400)) problem = "Each note can be up to 400 characters.";

    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }

    setBusy(true);
    const { data, error } = await createClient()
      .from("services")
      .update({
        name: title,
        category,
        billing: category === "website" ? "project" : "weekly",
        summary: short || null,
        description: long || null,
        terms: termList,
        is_active: active,
      })
      .eq("id", service.id)
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      setMessage({
        type: "error",
        text: error?.message.includes("billing_locked")
          ? "Delete this service's packages before changing its category."
          : error
            ? `Could not save: ${error.message}`
            : "Nothing was saved.",
      });
      return;
    }

    setMessage({ type: "ok", text: "Service saved." });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="service-name" label="Service name">
            <input
              id="service-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field
            id="service-category"
            label="Category"
            hint={
              service.packageCount > 0
                ? "Delete this service's packages to change its category."
                : "Social media services are billed weekly. Website services are billed per project."
            }
          >
            <select
              id="service-category"
              value={category}
              disabled={service.packageCount > 0}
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

        <Field id="service-summary" label="Short description" optional hint="Shown on cards.">
          <input
            id="service-summary"
            maxLength={300}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={fieldClass}
          />
        </Field>

        <Field
          id="service-description"
          label="Longer description"
          optional
          hint="Shown under the heading on the service page."
        >
          <textarea
            id="service-description"
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={fieldClass}
          />
        </Field>

        <Field
          id="service-terms"
          label={'"Good to know" notes'}
          optional
          hint="One note per line, up to 10. Shown under the packages."
        >
          <textarea
            id="service-terms"
            rows={5}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className={fieldClass}
          />
        </Field>

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-white"
          />
          <span>
            Active (visible on the website and in the booking form).
            <span className="block text-xs text-muted">
              Customers can only book a service that has at least one active package.
            </span>
          </span>
        </label>

        {message && (
          <p
            role="status"
            className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
          >
            {message.text}
          </p>
        )}

        <div>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save service"}
          </Button>
        </div>
      </form>

      <div className="border-t border-border pt-6">
        <ImageUploader
          label="Service image"
          folder="services"
          imageUrl={service.imageUrl}
          imagePath={service.imagePath}
          onSave={saveImage}
        />
      </div>
    </div>
  );
}