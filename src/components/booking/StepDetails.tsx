"use client";

import { cn } from "@/lib/utils";
import { MAX_DESCRIPTION } from "@/lib/booking";
import type { StepProps } from "@/types/booking";
import { Field, fieldClass, inputA11y } from "./Field";

export function StepDetails({ form, errors, update }: StepProps) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-semibold">Tell us about you</h2>
        <p className="mt-2 text-sm text-muted">
          We use these details to review your request and get back to you.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <h3 className="text-lg font-medium">About you</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fullName" label="Full name" error={errors.fullName}>
            <input
              {...inputA11y("fullName", errors.fullName)}
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={form.fullName}
              onChange={(e) => update({ fullName: e.target.value })}
              className={fieldClass}
            />
          </Field>
          <Field id="email" label="Email address" error={errors.email}>
            <input
              {...inputA11y("email", errors.email)}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => update({ email: e.target.value })}
              className={fieldClass}
            />
          </Field>
        </div>
        <Field
          id="instagram"
          label="Instagram username"
          error={errors.instagram}
          hint="Your username without the @."
        >
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted">
              @
            </span>
            <input
              {...inputA11y("instagram", errors.instagram)}
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              placeholder="yourbrand"
              value={form.instagram}
              onChange={(e) => update({ instagram: e.target.value.replace(/^@+/, "") })}
              className={cn(fieldClass, "pl-8")}
            />
          </div>
        </Field>
      </div>

      <div className="flex flex-col gap-5">
        <h3 className="text-lg font-medium">Your business</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="businessName"
            label="Business or brand name"
            error={errors.businessName}
          >
            <input
              {...inputA11y("businessName", errors.businessName)}
              type="text"
              autoComplete="organization"
              placeholder="Your business or personal brand"
              value={form.businessName}
              onChange={(e) => update({ businessName: e.target.value })}
              className={fieldClass}
            />
          </Field>
          <Field id="website" label="Website" optional error={errors.website}>
            <input
              {...inputA11y("website", errors.website)}
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              placeholder="yourbrand.com"
              value={form.website}
              onChange={(e) => update({ website: e.target.value })}
              className={fieldClass}
            />
          </Field>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <h3 className="text-lg font-medium">Your project</h3>
        <Field
          id="description"
          label="Describe your project"
          error={errors.description}
          hint={`${form.description.length}/${MAX_DESCRIPTION} characters`}
        >
          <textarea
            {...inputA11y("description", errors.description)}
            rows={5}
            maxLength={MAX_DESCRIPTION}
            placeholder="What would you like to achieve? Tell us about your goals, audience and anything we should know."
            value={form.description}
            onChange={(e) => update({ description: e.target.value })}
            className={fieldClass}
          />
        </Field>
      </div>
    </div>
  );
}
