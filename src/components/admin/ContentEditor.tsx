"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, RotateCcw, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { parseAmount } from "@/lib/finance";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type FieldDef =
  | { kind: "text"; key: string; label: string; max: number; hint?: string; multiline?: boolean }
    | { kind: "email"; key: string; label: string; hint?: string }
  | { kind: "handle"; key: string; label: string; hint?: string }
  | { kind: "url"; key: string; label: string; hint?: string }
  | { kind: "lines"; key: string; label: string; hint?: string; maxItems: number; maxLen: number }
  | {
      kind: "pairs";
      key: string;
      label: string;
      hint?: string;
      maxItems: number;
      titleMax: number;
      textMax: number;
      addLabel: string;
    }
  | { kind: "plans"; key: string; label: string; hint?: string; maxItems: number };

type Pair = { title: string; text: string };
type PlanRow = { name: string; monthly: string; features: string };
type Value = string | Pair[] | PlanRow[];
type Values = Record<string, Value>;
type Raw = Record<string, unknown>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

function splitLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function toState(fields: FieldDef[], raw: Raw): Values {
  const out: Values = {};

  for (const f of fields) {
    const v = raw[f.key];

    if (f.kind === "lines") {
      out[f.key] = Array.isArray(v) ? (v as string[]).join("\n") : "";
    } else if (f.kind === "pairs") {
      out[f.key] = Array.isArray(v)
        ? (v as Pair[]).map((p) => ({ title: p.title, text: p.text }))
        : [];
    } else if (f.kind === "plans") {
      out[f.key] = Array.isArray(v)
        ? (v as { name: string; monthly: number; features: string[] }[]).map((p) => ({
            name: p.name,
            monthly: String(p.monthly),
            features: p.features.join("\n"),
          }))
        : [];
    } else {
      out[f.key] = typeof v === "string" ? v : "";
    }
  }

  return out;
}

type Converted = { ok: true; value: unknown } | { ok: false; error: string };

function convert(f: FieldDef, v: Value): Converted {
  const bad = (error: string): Converted => ({ ok: false, error });
  const good = (value: unknown): Converted => ({ ok: true, value });

  if (f.kind === "text") {
    const s = (v as string).trim();
    if (!s) return bad(`${f.label} cannot be empty.`);
    if (s.length > f.max) return bad(`${f.label} can be up to ${f.max} characters.`);
    return good(s);
  }

  if (f.kind === "email") {
    const s = (v as string).trim();
    if (!EMAIL_RE.test(s) || s.length > 254) return bad(`${f.label}: enter a valid email address.`);
    return good(s);
  }

  if (f.kind === "handle") {
    const s = (v as string).trim().replace(/^@+/, "");
    if (!HANDLE_RE.test(s))
      return bad(`${f.label}: use letters, numbers, dots and underscores only (up to 30).`);
    return good(s);
  }

  if (f.kind === "url") {
    const s = (v as string).trim();
    if (!s) return good("");
    try {
      const url = new URL(s);
      if (url.protocol !== "https:" || !url.hostname.includes(".") || /\s/.test(s) || s.length > 300) {
        return bad(`${f.label}: enter a full link starting with https://`);
      }
    } catch {
      return bad(`${f.label}: enter a full link starting with https://`);
    }
    return good(s);
  }

  if (f.kind === "lines") {
    const items = splitLines(v as string);
    if (items.length > f.maxItems) return bad(`${f.label}: up to ${f.maxItems} lines.`);
    if (items.some((item) => item.length > f.maxLen))
      return bad(`${f.label}: each line can be up to ${f.maxLen} characters.`);
    return good(items);
  }

  if (f.kind === "pairs") {
    const rows = (v as Pair[])
      .map((p) => ({ title: p.title.trim(), text: p.text.trim() }))
      .filter((p) => p.title || p.text);
    if (rows.length > f.maxItems) return bad(`${f.label}: up to ${f.maxItems} items.`);
    for (const p of rows) {
      if (!p.title || !p.text) return bad(`${f.label}: every item needs both a title and a text.`);
      if (p.title.length > f.titleMax)
        return bad(`${f.label}: titles can be up to ${f.titleMax} characters.`);
      if (p.text.length > f.textMax)
        return bad(`${f.label}: texts can be up to ${f.textMax} characters.`);
    }
    return good(rows);
  }

  // plans
  const rows = (v as PlanRow[]).filter((r) => r.name.trim() || r.monthly.trim() || r.features.trim());
  if (rows.length > f.maxItems) return bad(`${f.label}: up to ${f.maxItems} plans.`);

  const plans: { name: string; monthly: number; features: string[] }[] = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const name = r.name.trim();
    const monthly = parseAmount(r.monthly);
    const features = splitLines(r.features);

    if (name.length < 2 || name.length > 60)
      return bad(`Plan ${i + 1}: the name must be 2 to 60 characters.`);
    if (monthly === null)
      return bad(`Plan ${i + 1}: enter a monthly price above 0, with up to 2 decimals.`);
    if (features.length > 10) return bad(`Plan ${i + 1}: up to 10 features.`);
    if (features.some((item) => item.length > 200))
      return bad(`Plan ${i + 1}: each feature can be up to 200 characters.`);

    plans.push({ name, monthly, features });
  }
  return good(plans);
}

function dbMessage(message: string) {
  if (message.includes("invalid_url")) return "One of the links is not valid. Links must start with https://";
  if (message.includes("invalid_email")) return "The email address is not valid.";
  if (message.includes("invalid_handle")) return "The Instagram username is not valid.";
  if (message.includes("setting_too_large")) return "That text is too long to save.";
  return `Could not save: ${message}`;
}

export function ContentEditor({
  id,
  fields,
  values,
  defaults,
}: {
  id: string;
  fields: FieldDef[];
  values: Raw;
  defaults: Raw;
}) {
  const router = useRouter();
  const [state, setState] = useState<Values>(() => toState(fields, values));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function set(key: string, value: Value) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  function updatePair(key: string, index: number, patch: Partial<Pair>) {
    setState((prev) => ({
      ...prev,
      [key]: (prev[key] as Pair[]).map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  }

  function updatePlan(key: string, index: number, patch: Partial<PlanRow>) {
    setState((prev) => ({
      ...prev,
      [key]: (prev[key] as PlanRow[]).map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const rows: { key: string; value: unknown }[] = [];
    for (const f of fields) {
      const result = convert(f, state[f.key]);
      if (!result.ok) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      rows.push({ key: f.key, value: result.value });
    }

    setBusy(true);
    const { data, error } = await createClient()
      .from("site_settings")
      .upsert(rows, { onConflict: "key" })
      .select("key");
    setBusy(false);

    if (error || !data || data.length !== rows.length) {
      setMessage({
        type: "error",
        text: error ? dbMessage(error.message) : "Not everything was saved. Please try again.",
      });
      return;
    }

    setMessage({ type: "ok", text: "Saved. The website now shows your changes." });
    router.refresh();
  }

  function restore() {
    setState(toState(fields, defaults));
    setMessage({ type: "ok", text: "Original text restored in the form. Click Save to apply it." });
  }

  const fid = (key: string) => `${id}-${key}`;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {fields.map((f) => {
        if (f.kind === "text") {
          return (
            <Field key={f.key} id={fid(f.key)} label={f.label} hint={f.hint}>
              {f.multiline ? (
                <textarea
                  id={fid(f.key)}
                  rows={3}
                  maxLength={f.max}
                  value={state[f.key] as string}
                  onChange={(e) => set(f.key, e.target.value)}
                  className={fieldClass}
                />
              ) : (
                <input
                  id={fid(f.key)}
                  maxLength={f.max}
                  value={state[f.key] as string}
                  onChange={(e) => set(f.key, e.target.value)}
                  className={fieldClass}
                />
              )}
            </Field>
          );
        }

        if (f.kind === "email" || f.kind === "handle" || f.kind === "url") {
          return (
            <Field
              key={f.key}
              id={fid(f.key)}
              label={f.label}
              hint={f.hint}
              optional={f.kind === "url"}
            >
              <input
                id={fid(f.key)}
                type={f.kind === "email" ? "email" : "text"}
                inputMode={f.kind === "url" ? "url" : undefined}
                autoCapitalize="none"
                value={state[f.key] as string}
                onChange={(e) => set(f.key, e.target.value)}
                className={fieldClass}
              />
            </Field>
          );
        }

        if (f.kind === "lines") {
          return (
            <Field key={f.key} id={fid(f.key)} label={f.label} hint={f.hint}>
              <textarea
                id={fid(f.key)}
                rows={5}
                value={state[f.key] as string}
                onChange={(e) => set(f.key, e.target.value)}
                className={fieldClass}
              />
            </Field>
          );
        }

        if (f.kind === "pairs") {
          const list = state[f.key] as Pair[];
          return (
            <fieldset key={f.key} className="flex flex-col gap-3">
              <legend className="mb-1 text-sm font-medium">{f.label}</legend>
              {f.hint && <p className="text-xs text-muted">{f.hint}</p>}
              {list.map((p, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3"
                >
                  <div className="flex gap-2">
                    <input
                      aria-label={`${f.label}: title ${i + 1}`}
                      maxLength={f.titleMax}
                      placeholder="Title"
                      value={p.title}
                      onChange={(e) => updatePair(f.key, i, { title: e.target.value })}
                      className={fieldClass}
                    />
                    <button
                      type="button"
                      aria-label={`Remove item ${i + 1}`}
                      onClick={() => set(f.key, list.filter((_, j) => j !== i))}
                      className="rounded-full border border-border p-2 text-muted transition-colors hover:text-danger"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    aria-label={`${f.label}: text ${i + 1}`}
                    rows={2}
                    maxLength={f.textMax}
                    placeholder="Text"
                    value={p.text}
                    onChange={(e) => updatePair(f.key, i, { text: e.target.value })}
                    className={fieldClass}
                  />
                </div>
              ))}
              {list.length < f.maxItems && (
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => set(f.key, [...list, { title: "", text: "" }])}
                  >
                    <Plus className="h-4 w-4" /> {f.addLabel}
                  </Button>
                </div>
              )}
            </fieldset>
          );
        }

        const plans = state[f.key] as PlanRow[];
        return (
          <fieldset key={f.key} className="flex flex-col gap-3">
            <legend className="mb-1 text-sm font-medium">{f.label}</legend>
            {f.hint && <p className="text-xs text-muted">{f.hint}</p>}
            {plans.map((p, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3"
              >
                <div className="grid gap-2 sm:grid-cols-[1fr_10rem_auto]">
                  <input
                    aria-label={`Plan ${i + 1} name`}
                    maxLength={60}
                    placeholder="Plan name"
                    value={p.name}
                    onChange={(e) => updatePlan(f.key, i, { name: e.target.value })}
                    className={fieldClass}
                  />
                  <input
                    aria-label={`Plan ${i + 1} price per month (USD)`}
                    inputMode="decimal"
                    placeholder="USD per month"
                    value={p.monthly}
                    onChange={(e) => updatePlan(f.key, i, { monthly: e.target.value })}
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    aria-label={`Remove plan ${i + 1}`}
                    onClick={() => set(f.key, plans.filter((_, j) => j !== i))}
                    className="justify-self-end rounded-full border border-border p-2 text-muted transition-colors hover:text-danger"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  aria-label={`Plan ${i + 1} features`}
                  rows={4}
                  placeholder="What is included. One item per line."
                  value={p.features}
                  onChange={(e) => updatePlan(f.key, i, { features: e.target.value })}
                  className={fieldClass}
                />
              </div>
            ))}
            {plans.length < f.maxItems && (
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => set(f.key, [...plans, { name: "", monthly: "", features: "" }])}
                >
                  <Plus className="h-4 w-4" /> Add a plan
                </Button>
              </div>
            )}
          </fieldset>
        );
      })}

      {message && (
        <p
          role="status"
          className={cn("text-sm", message.type === "ok" ? "text-success" : "text-danger")}
        >
          {message.text}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : "Save changes"}
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={restore}>
          <RotateCcw className="h-4 w-4" /> Restore original text
        </Button>
      </div>
    </form>
  );
}