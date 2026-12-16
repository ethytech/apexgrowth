"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { getTimezones, isoDate, timeSlots } from "@/lib/booking";
import { cn } from "@/lib/utils";
import type { Channel, StepProps } from "@/types/booking";
import { InstagramIcon } from "@/components/layout/Footer";
import { Field, fieldClass, inputA11y } from "./Field";
import { OptionCard } from "./OptionCard";

export function StepConsultation({ form, errors, update }: StepProps) {
  const [minDate] = useState(() => isoDate(1));
  const [maxDate] = useState(() => isoDate(90));
  const [zones] = useState(() => getTimezones(form.timezone));

  const channels: { id: Channel; name: string; text: string; icon: typeof Mail }[] = [
    {
      id: "instagram",
      name: "Instagram DM",
      text: "We prepare your message. You copy it and send it to our Instagram.",
      icon: InstagramIcon as unknown as typeof Mail,
    },
    {
      id: "email",
      name: "Email",
      text: "Opens your email app with your message ready to send.",
      icon: Mail,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-semibold">Pick a consultation time</h2>
        <p className="mt-2 text-sm text-muted">
          Choose the time that suits you. This is your preference. The final time is
          agreed when we review your request.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="date" label="Preferred date" error={errors.date}>
          <input
            {...inputA11y("date", errors.date)}
            type="date"
            min={minDate}
            max={maxDate}
            value={form.date}
            onChange={(e) => update({ date: e.target.value })}
            className={cn(fieldClass, "[color-scheme:dark]")}
          />
        </Field>
        <Field id="time" label="Preferred time" error={errors.time}>
          <select
            {...inputA11y("time", errors.time)}
            value={form.time}
            onChange={(e) => update({ time: e.target.value })}
            className={cn(fieldClass, "[color-scheme:dark]")}
          >
            <option value="">Select a time</option>
            {timeSlots.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        id="timezone"
        label="Your timezone"
        error={errors.timezone}
        hint="We detected this from your device. Change it if needed."
      >
        <select
          {...inputA11y("timezone", errors.timezone)}
          value={form.timezone}
          onChange={(e) => update({ timezone: e.target.value })}
          className={cn(fieldClass, "[color-scheme:dark]")}
        >
          <option value="">Select your timezone</option>
          {zones.map((z) => (
            <option key={z} value={z}>
              {z.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-medium">How would you like to send your request?</h3>
        <div role="radiogroup" aria-label="Contact method" className="grid gap-4 sm:grid-cols-2">
          {channels.map(({ id, name, text, icon: Icon }) => (
            <OptionCard
              key={id}
              selected={form.channel === id}
              onClick={() => update({ channel: id })}
            >
              <Icon className="h-6 w-6" />
              <div>
                <p className="font-medium">{name}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </OptionCard>
          ))}
        </div>
        {errors.channel && <p role="alert" className="text-xs text-danger">{errors.channel}</p>}
      </div>
    </div>
  );
}