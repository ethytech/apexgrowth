"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { parseAmount } from "@/lib/finance";
import { linesToArray, SLUG_RE, slugify } from "@/lib/services-admin";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type PackageData = {
  id: string;
  slug: string;
  name: string;
  weekly: string;
  fourWeeks: string;
  oneTime: string;
  startsAt: boolean;
  recommended: boolean;
  active: boolean;
  features: string;
};

function dbMessage(error: { code?: string; message: string }) {
  if (error.code === "23505")
    return "A package with a similar name already exists in this service. Choose a different name.";
  if (error.message.includes("weekly_prices_required"))
    return "Enter both the weekly price and the 4-week price.";
  if (error.message.includes("project_price_required")) return "Enter the project price.";
  return `Could not save: ${error.message}`;
}

export function PackageEditor({
  serviceId,
  billing,
  nextSort,
  pkg,
}: {
  serviceId: string;
  billing: "weekly" | "project";
  nextSort: number;
  pkg?: PackageData;
}) {
  const router = useRouter();
  const idp = pkg ? `pkg-${pkg.id}` : "pkg-new";

  const [name, setName] = useState(pkg?.name ?? "");
  const [slug, setSlug] = useState(pkg?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(false);
  const [weekly, setWeekly] = useState(pkg?.weekly ?? "");
  const [fourWeeks, setFourWeeks] = useState(pkg?.fourWeeks ?? "");
  const [oneTime, setOneTime] = useState(pkg?.oneTime ?? "");
  const [startsAt, setStartsAt] = useState(pkg?.startsAt ?? false);
  const [recommended, setRecommended] = useState(pkg?.recommended ?? false);
  const [active, setActive] = useState(pkg?.active ?? true);
  const [features, setFeatures] = useState(pkg?.features ?? "");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function onName(value: string) {
    setName(value);
    if (!pkg && !slugTouched) setSlug(slugify(value));
  }

  function fail(text: string) {
    setMessage({ type: "error", text });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const title = name.trim();
    const list = linesToArray(features);
    const w = billing === "weekly" ? parseAmount(weekly) : null;
    const f = billing === "weekly" ? parseAmount(fourWeeks) : null;
    const o = billing === "project" ? parseAmount(oneTime) : null;

    if (title.length < 2 || title.length > 100) return fail("Name must be 2 to 100 characters.");
    if (!pkg && (slug.length < 2 || slug.length > 50 || !SLUG_RE.test(slug)))
      return fail("Web address name: 2 to 50 characters, lowercase letters, numbers and hyphens.");
    if (billing === "weekly") {
      if (w === null || w > 100000)
        return fail("Enter a weekly price above 0 and up to 100,000, with up to 2 decimals.");
      if (f === null || f > 400000)
        return fail("Enter a 4-week price above 0 and up to 400,000, with up to 2 decimals.");
    } else if (o === null) {
      return fail("Enter a project price above 0, with up to 2 decimals.");
    }
    if (list.length > 20) return fail("You can add up to 20 features.");
    if (list.some((item) => item.length > 200))
      return fail("Each feature can be up to 200 characters.");

    const payload = {
      name: title,
      weekly_price: w,
      four_week_price: f,
      one_time_price: o,
      is_starting_price: billing === "project" ? startsAt : false,
      features: list,
      is_recommended: recommended,
      is_active: active,
    };

    setBusy(true);
    const supabase = createClient();

    if (pkg) {
      const { data, error } = await supabase
        .from("packages")
        .update(payload)
        .eq("id", pkg.id)
        .select("id");
      setBusy(false);

      if (error || !data || data.length === 0) {
        return fail(error ? dbMessage(error) : "Nothing was saved.");
      }
      setMessage({ type: "ok", text: "Package saved." });
      router.refresh();
      return;
    }

    const { data, error } = await supabase
      .from("packages")
      .insert({ ...payload, service_id: serviceId, slug, sort_order: nextSort })
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      return fail(error ? dbMessage(error) : "Nothing was saved.");
    }

    setName("");
    setSlug("");
    setSlugTouched(false);
    setWeekly("");
    setFourWeeks("");
    setOneTime("");
    setStartsAt(false);
    setRecommended(false);
    setActive(true);
    setFeatures("");
    setMessage({ type: "ok", text: "Package added." });
    router.refresh();
  }

  async function remove() {
    if (!pkg) return;
    setBusy(true);
    setMessage(null);

    const { data, error } = await createClient()
      .from("packages")
      .delete()
      .eq("id", pkg.id)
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${idp}-name`} label="Package name">
          <input
            id={`${idp}-name`}
            value={name}
            onChange={(e) => onName(e.target.value)}
            placeholder="For example: Growth"
            className={fieldClass}
          />
        </Field>

        {!pkg && (
          <Field
            id={`${idp}-slug`}
            label="Web address name"
            hint="Used in booking links. It cannot be changed later."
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
      </div>

      {billing === "weekly" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${idp}-weekly`} label="Price per week (USD)">
            <input
              id={`${idp}-weekly`}
              inputMode="decimal"
              value={weekly}
              onChange={(e) => setWeekly(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field id={`${idp}-four`} label="Price for 4 weeks (USD)">
            <input
              id={`${idp}-four`}
              inputMode="decimal"
              value={fourWeeks}
              onChange={(e) => setFourWeeks(e.target.value)}
              className={fieldClass}
            />
            {parseAmount(weekly) !== null && (
              <button
                type="button"
                onClick={() =>
                  setFourWeeks(String(Math.round((parseAmount(weekly) ?? 0) * 4 * 100) / 100))
                }
                className="w-fit text-xs text-muted underline underline-offset-4 hover:text-foreground"
              >
                Set to 4 × weekly price
              </button>
            )}
          </Field>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${idp}-one`} label="Project price (USD)">
            <input
              id={`${idp}-one`}
              inputMode="decimal"
              value={oneTime}
              onChange={(e) => setOneTime(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <label className="flex items-start gap-3 self-end pb-2 text-sm">
            <input
              type="checkbox"
              checked={startsAt}
              onChange={(e) => setStartsAt(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-white"
            />
            <span>
              Show as a starting price (for example &quot;$599+&quot;).
              <span className="block text-xs text-muted">Use this when extras are quoted separately.</span>
            </span>
          </label>
        </div>
      )}

      <Field
        id={`${idp}-features`}
        label="What is included"
        hint="One item per line, up to 20. Add or remove lines to change the list."
      >
        <textarea
          id={`${idp}-features`}
          rows={7}
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          className={fieldClass}
        />
      </Field>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={recommended}
            onChange={(e) => setRecommended(e.target.checked)}
            className="h-4 w-4 accent-white"
          />
          Mark as recommended
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 accent-white"
          />
          Active
        </label>
      </div>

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
          {busy ? "Saving..." : pkg ? "Save package" : "Add package"}
        </Button>

        {pkg &&
          (!confirmDelete ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="text-danger hover:text-danger"
            >
              <Trash2 className="h-4 w-4" /> Delete package
            </Button>
          ) : (
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Delete this package?</span>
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