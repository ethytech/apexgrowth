"use client";

import { Check } from "lucide-react";
import { getDurations, MAX_CUSTOM_WEEKS, MIN_CUSTOM_WEEKS } from "@/data/booking";
import { getSelection } from "@/lib/booking";
import { usd } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { StepProps } from "@/types/booking";
import { useCatalog } from "./CatalogContext";
import { Field, fieldClass, inputA11y } from "./Field";
import { OptionCard } from "./OptionCard";

export function StepPackage({ form, errors, update }: StepProps) {
  const catalog = useCatalog();
  const { service, price } = getSelection(form, catalog);

  if (!service) {
    return (
      <p className="text-sm text-muted">Please go back and choose a service first.</p>
    );
  }

  const plans = service.plans;
  const durations = getDurations(service.billing);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-semibold">Choose your {service.name} package</h2>
        <p className="mt-2 text-sm text-muted">
          Compare what is included, then pick a duration.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label="Package" className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <OptionCard
              key={plan.id}
              selected={form.planId === plan.id}
              onClick={() => update({ planId: plan.id })}
            >
              <div className="flex flex-wrap items-center gap-2 pr-7">
                <span className="font-medium">{plan.name}</span>
                {plan.recommended && (
                  <span className="rounded-full bg-foreground px-2 py-0.5 text-[10px] font-medium text-background">
                    Recommended
                  </span>
                )}
              </div>
              <div>
                {plan.oneTime !== undefined ? (
                  <>
                    <p className="text-3xl font-semibold">
                      {plan.startsAt ? "From " : ""}
                      {usd(plan.oneTime)}
                    </p>
                    <p className="text-xs text-muted">One-time project</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-semibold">
                      {usd(plan.weekly ?? 0)}
                      <span className="text-sm font-normal text-muted">/week</span>
                    </p>
                    <p className="text-xs text-muted">{usd(plan.fourWeeks ?? 0)} for 4 weeks</p>
                  </>
                )}
              </div>
              <ul className="flex flex-col gap-2 text-sm text-muted">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                    {f}
                  </li>
                ))}
              </ul>
            </OptionCard>
          ))}
        </div>
        {errors.planId && <p role="alert" className="text-xs text-danger">{errors.planId}</p>}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-medium">Duration</h3>
        <div
          role="radiogroup"
          aria-label="Duration"
          className={cn("grid gap-4", durations.length > 1 && "sm:grid-cols-3")}
        >
          {durations.map((d) => (
            <OptionCard
              key={d.id}
              selected={form.duration === d.id}
              onClick={() => update({ duration: d.id })}
            >
              <p className="pr-7 font-medium">{d.label}</p>
              <p className="text-sm text-muted">{d.description}</p>
            </OptionCard>
          ))}
        </div>
        {errors.duration && <p role="alert" className="text-xs text-danger">{errors.duration}</p>}

        {form.duration === "custom" && (
          <div className="max-w-xs">
            <Field
              id="customWeeks"
              label="Number of weeks"
              error={errors.customWeeks}
              hint={`From ${MIN_CUSTOM_WEEKS} to ${MAX_CUSTOM_WEEKS} weeks, at the weekly rate.`}
            >
              <input
                {...inputA11y("customWeeks", errors.customWeeks)}
                type="number"
                min={MIN_CUSTOM_WEEKS}
                max={MAX_CUSTOM_WEEKS}
                step={1}
                value={form.customWeeks || ""}
                onChange={(e) => update({ customWeeks: Number(e.target.value) })}
                className={fieldClass}
              />
            </Field>
          </div>
        )}
      </div>

      {price && (
        <div className="flex items-end justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
          <div>
            <p className="text-sm text-muted">Total</p>
            {price.note && <p className="mt-1 text-xs text-muted">{price.note}</p>}
          </div>
          <p className="text-3xl font-semibold">
            {price.display}
            <span className="ml-1 text-sm font-normal text-muted">USD</span>
          </p>
        </div>
      )}
      {service.billing === "project" && (
        <p className="text-xs text-muted">
          Domain, hosting and paid third-party costs are separate, where applicable.
        </p>
      )}
    </div>
  );
}