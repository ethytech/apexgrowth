"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { isDateString, projectStatuses } from "@/lib/admin";
import type { Option } from "@/lib/project-options";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type ProjectData = {
  id: string;
  title: string;
  clientId: string;
  serviceId: string;
  bookingId: string;
  status: string;
  progress: number;
  deadline: string;
  notes: string;
};

const selectClass = cn(fieldClass, "[color-scheme:dark]");

export function ProjectForm({
  project,
  clients,
  services,
  bookings,
}: {
  project?: ProjectData;
  clients: Option[];
  services: Option[];
  bookings: Option[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(project?.title ?? "");
  const [clientId, setClientId] = useState(project?.clientId ?? "");
  const [serviceId, setServiceId] = useState(project?.serviceId ?? "");
  const [bookingId, setBookingId] = useState(project?.bookingId ?? "");
  const [status, setStatus] = useState(project?.status ?? "not_started");
  const [progress, setProgress] = useState(project?.progress ?? 0);
  const [deadline, setDeadline] = useState(project?.deadline ?? "");
  const [notes, setNotes] = useState(project?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function changeStatus(next: string) {
    setStatus(next);
    if (next === "completed") setProgress(100);
  }

  async function save(statusOverride?: string) {
    setMessage(null);

    const finalStatus = statusOverride ?? status;
    const name = title.trim();
    const note = notes.trim();

    let problem = "";
    if (name.length < 2 || name.length > 150) problem = "Title must be 2 to 150 characters.";
    else if (deadline && !isDateString(deadline)) problem = "Enter a valid deadline.";
    else if (note.length > 4000) problem = "Notes can be up to 4000 characters.";

    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }

    const payload = {
      title: name,
      client_id: clientId || null,
      service_id: serviceId || null,
      booking_id: bookingId || null,
      status: finalStatus,
      progress: finalStatus === "completed" ? 100 : progress,
      deadline: deadline || null,
      notes: note || null,
    };

    setBusy(true);
    const supabase = createClient();

    if (project) {
      const { data, error } = await supabase
        .from("projects")
        .update(payload)
        .eq("id", project.id)
        .select("id");
      setBusy(false);

      if (error || !data || data.length === 0) {
        setMessage({
          type: "error",
          text: error ? `Could not save: ${error.message}` : "Nothing was saved.",
        });
        return;
      }
      if (statusOverride) changeStatus(statusOverride);
      setMessage({ type: "ok", text: "Project saved." });
      router.refresh();
      return;
    }

    const { data, error } = await supabase.from("projects").insert(payload).select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      setMessage({
        type: "error",
        text: error ? `Could not save: ${error.message}` : "Nothing was saved.",
      });
      return;
    }
    router.push(`/admin/projects/${data[0].id}`);
    router.refresh();
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="flex flex-col gap-4"
    >
      <Field id="project-title" label="Project title">
        <input
          id="project-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="For example: Website for Mary Nail Salon"
          className={fieldClass}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="project-client" label="Client" optional>
          <select
            id="project-client"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className={selectClass}
          >
            <option value="">No client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="project-service" label="Service" optional>
          <select
            id="project-service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className={selectClass}
          >
            <option value="">No service</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="project-booking" label="Linked booking" optional>
        <select
          id="project-booking"
          value={bookingId}
          onChange={(e) => setBookingId(e.target.value)}
          className={selectClass}
        >
          <option value="">No booking</option>
          {bookings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="project-status" label="Status">
          <select
            id="project-status"
            value={status}
            onChange={(e) => changeStatus(e.target.value)}
            className={selectClass}
          >
            {projectStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="project-deadline" label="Deadline" optional>
          <input
            id="project-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={selectClass}
          />
        </Field>
      </div>

      <Field
        id="project-progress"
        label={`Progress: ${progress}%`}
        hint={status === "completed" ? "Completed projects are always 100%." : undefined}
      >
        <input
          id="project-progress"
          type="range"
          min={0}
          max={100}
          step={5}
          value={progress}
          disabled={status === "completed"}
          onChange={(e) => setProgress(Number(e.target.value))}
          className="w-full accent-white"
        />
      </Field>

      <Field id="project-notes" label="Internal notes" optional hint="Only you can see these notes.">
        <textarea
          id="project-notes"
          rows={5}
          maxLength={4000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={fieldClass}
        />
      </Field>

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
          {busy ? "Saving..." : project ? "Save project" : "Create project"}
        </Button>
        {project && status !== "completed" && (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => void save("completed")}
          >
            <Check className="h-4 w-4" /> Mark completed
          </Button>
        )}
      </div>
    </form>
  );
}