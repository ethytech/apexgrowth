"use client";

import { Pencil } from "lucide-react";
import {
  cleanInstagram,
  formatDate,
  formatTime,
  getSelection,
  normalizeUrl,
} from "@/lib/booking";
import type { StepProps } from "@/types/booking";
import { useCatalog } from "./CatalogContext";

function Section({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-medium">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
        >
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
      </div>
      <dl className="flex flex-col gap-3 text-sm">{children}</dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="whitespace-pre-wrap break-words sm:text-right">{value}</dd>
    </div>
  );
}

export function StepReview({
  form,
  errors,
  update,
  onEdit,
}: StepProps & { onEdit: (step: number) => void }) {
  const catalog = useCatalog();
const { category, service, plan, duration, price } = getSelection(form, catalog);
  const site = normalizeUrl(form.website);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Review your request</h2>
        <p className="mt-2 text-sm text-muted">
          Check everything below. You can edit any section before you submit.
        </p>
      </div>

      <Section title="Service and package" onEdit={() => onEdit(1)}>
        <Row label="Category" value={category?.name ?? ""} />
        <Row label="Service" value={service?.name ?? ""} />
        <Row label="Package" value={plan?.name ?? ""} />
        <Row label="Duration" value={duration} />
      </Section>

      <Section title="Your details" onEdit={() => onEdit(2)}>
        <Row label="Name" value={form.fullName.trim()} />
        <Row label="Email" value={form.email.trim()} />
        <Row label="Instagram" value={`@${cleanInstagram(form.instagram)}`} />
        <Row label="Business or brand" value={form.businessName.trim()} />
        <Row label="Website" value={site || "Not provided"} />
        <Row label="Project" value={form.description.trim()} />
      </Section>

      <Section title="Consultation" onEdit={() => onEdit(3)}>
        <Row label="Date" value={formatDate(form.date)} />
        <Row label="Time" value={formatTime(form.time)} />
        <Row label="Timezone" value={form.timezone.replace(/_/g, " ")} />
        <Row
          label="Send request by"
          value={form.channel === "instagram" ? "Instagram DM" : "Email"}
        />
      </Section>

      <div className="flex items-end justify-between gap-4 rounded-2xl border border-white/30 bg-card-hover p-5">
        <div>
          <p className="text-sm text-muted">Total</p>
          {price?.note && <p className="mt-1 text-xs text-muted">{price.note}</p>}
        </div>
        <p className="text-3xl font-semibold">
          {price?.display}
          <span className="ml-1 text-sm font-normal text-muted">USD</span>
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.agreed}
            onChange={(e) => update({ agreed: e.target.checked })}
            aria-invalid={errors.agreed ? true : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 accent-white"
          />
          <span>
            I understand this is a booking request. It is not confirmed until Apexgrowth
            reviews and approves it.
          </span>
        </label>
        {errors.agreed && <p role="alert" className="text-xs text-danger">{errors.agreed}</p>}
      </div>
    </div>
  );
}