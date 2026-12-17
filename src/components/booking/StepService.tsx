"use client";

import { categories } from "@/data/booking";
import type { CategoryId, StepProps } from "@/types/booking";
import { useCatalog } from "./CatalogContext";
import { OptionCard } from "./OptionCard";

export function StepService({ form, errors, update }: StepProps) {
  const catalog = useCatalog();

  const availableCategories = categories.filter((c) =>
    catalog.services.some((s) => s.category === c.id)
  );
  const services = catalog.services.filter((s) => s.category === form.category);
  const selected = catalog.services.find((s) => s.id === form.serviceId);

  function durationFor(billing: "weekly" | "project" | undefined) {
    if (billing === "project") return "one-time" as const;
    return form.duration === "one-time" ? ("" as const) : form.duration;
  }

  function chooseCategory(id: CategoryId) {
    if (id === form.category) return;
    const list = catalog.services.filter((s) => s.category === id);
    const only = list.length === 1 ? list[0] : undefined;
    update({
      category: id,
      serviceId: only ? only.id : "",
      planId: "",
      duration: durationFor(only?.billing),
    });
  }

  function chooseService(id: string) {
    if (id === form.serviceId) return;
    const service = catalog.services.find((s) => s.id === id);
    update({ serviceId: id, planId: "", duration: durationFor(service?.billing) });
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-semibold">What do you need?</h2>
        <p className="mt-2 text-sm text-muted">Start by choosing a service category.</p>
      </div>

      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label="Service category" className="grid gap-4 sm:grid-cols-2">
          {availableCategories.map(({ id, name, description, icon: Icon }) => (
            <OptionCard
              key={id}
              selected={form.category === id}
              onClick={() => chooseCategory(id)}
            >
              <Icon className="h-6 w-6" />
              <div>
                <p className="font-medium">{name}</p>
                <p className="mt-1 text-sm text-muted">{description}</p>
              </div>
            </OptionCard>
          ))}
        </div>
        {errors.category && (
          <p role="alert" className="text-xs text-danger">{errors.category}</p>
        )}
      </div>

      {form.category && services.length > 1 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-medium">Choose a service</h3>
          <div role="radiogroup" aria-label="Service" className="grid gap-4 sm:grid-cols-3">
            {services.map((s) => (
              <OptionCard
                key={s.id}
                selected={form.serviceId === s.id}
                onClick={() => chooseService(s.id)}
              >
                <p className="pr-7 font-medium">{s.name}</p>
                <p className="text-sm text-muted">{s.summary}</p>
              </OptionCard>
            ))}
          </div>
          {errors.serviceId && (
            <p role="alert" className="text-xs text-danger">{errors.serviceId}</p>
          )}
        </div>
      )}

      {selected?.billing === "project" && (
        <p className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
          This service is priced per project, not per week. Extra functionality is quoted
          separately.
        </p>
      )}
    </div>
  );
}