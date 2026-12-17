"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cleanInstagram, normalizeUrl } from "@/lib/booking";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";

export type ClientData = {
  id: string;
  fullName: string;
  email: string;
  instagram: string;
  businessName: string;
  website: string;
  notes: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_RE = /^[A-Za-z0-9._]{1,30}$/;

function saveError(error: { code?: string; message: string } | null) {
  if (error?.code === "23505") return "A client with this email already exists.";
  return error ? `Could not save: ${error.message}` : "Nothing was saved.";
}

export function ClientForm({ client }: { client?: ClientData }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(client?.fullName ?? "");
  const [email, setEmail] = useState(client?.email ?? "");
  const [instagram, setInstagram] = useState(client?.instagram ?? "");
  const [businessName, setBusinessName] = useState(client?.businessName ?? "");
  const [website, setWebsite] = useState(client?.website ?? "");
  const [notes, setNotes] = useState(client?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const name = fullName.trim();
    const mail = email.trim().toLowerCase();
    const insta = cleanInstagram(instagram);
    const business = businessName.trim();
    const site = normalizeUrl(website);
    const note = notes.trim();

    let problem = "";
    if (name.length < 2 || name.length > 100) problem = "Name must be 2 to 100 characters.";
    else if (!EMAIL_RE.test(mail) || mail.length > 254) problem = "Enter a valid email address.";
    else if (insta && !INSTAGRAM_RE.test(insta))
      problem = "Instagram username can only use letters, numbers, dots and underscores.";
    else if (business.length > 100) problem = "Business name is too long.";
    else if (site === null || site.length > 300)
      problem = "Enter a valid website address, or leave it empty.";
    else if (note.length > 2000) problem = "Notes can be up to 2000 characters.";

    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }

    const payload = {
      full_name: name,
      email: mail,
      instagram: insta || null,
      business_name: business || null,
      website: site || null,
      notes: note || null,
    };

    setBusy(true);
    const supabase = createClient();

    if (client) {
      const { data, error } = await supabase
        .from("clients")
        .update(payload)
        .eq("id", client.id)
        .select("id");
      setBusy(false);

      if (error || !data || data.length === 0) {
        setMessage({ type: "error", text: saveError(error) });
        return;
      }
      setMessage({ type: "ok", text: "Client saved." });
      router.refresh();
      return;
    }

    const { data, error } = await supabase.from("clients").insert(payload).select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      setMessage({ type: "error", text: saveError(error) });
      return;
    }
    router.push(`/admin/clients/${data[0].id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="client-name" label="Full name">
          <input
            id="client-name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field id="client-email" label="Email">
          <input
            id="client-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field id="client-instagram" label="Instagram username" optional>
          <input
            id="client-instagram"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value.replace(/^@+/, ""))}
            className={fieldClass}
          />
        </Field>
        <Field id="client-business" label="Business or brand" optional>
          <input
            id="client-business"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className={fieldClass}
          />
        </Field>
      </div>

      <Field id="client-website" label="Website" optional>
        <input
          id="client-website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className={fieldClass}
        />
      </Field>

      <Field
        id="client-notes"
        label="Internal notes"
        optional
        hint="Only you can see these notes."
      >
        <textarea
          id="client-notes"
          rows={4}
          maxLength={2000}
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

      <div>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : client ? "Save client" : "Add client"}
        </Button>
      </div>
    </form>
  );
}