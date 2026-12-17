"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { cleanInstagram, MAX_DESCRIPTION, normalizeUrl } from "@/lib/booking";
import { createClient } from "@/lib/supabase/client";
import { Field, fieldClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Props = {
  id: string;
  fullName: string;
  email: string;
  instagram: string;
  businessName: string;
  website: string;
  description: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_RE = /^[A-Za-z0-9._]{1,30}$/;

export function BookingEditForm(props: Props) {
  const router = useRouter();
  const [fullName, setFullName] = useState(props.fullName);
  const [email, setEmail] = useState(props.email);
  const [instagram, setInstagram] = useState(props.instagram);
  const [businessName, setBusinessName] = useState(props.businessName);
  const [website, setWebsite] = useState(props.website);
  const [description, setDescription] = useState(props.description);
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
    const desc = description.trim();

    let problem = "";
    if (name.length < 2 || name.length > 100) problem = "Name must be 2 to 100 characters.";
    else if (!EMAIL_RE.test(mail)) problem = "Enter a valid email address.";
    else if (!INSTAGRAM_RE.test(insta)) problem = "Instagram username can only use letters, numbers, dots and underscores.";
    else if (business.length < 2 || business.length > 100) problem = "Business name must be 2 to 100 characters.";
    else if (site === null || site.length > 300) problem = "Enter a valid website address, or leave it empty.";
    else if (desc.length < 20 || desc.length > MAX_DESCRIPTION)
      problem = `Project description must be 20 to ${MAX_DESCRIPTION} characters.`;

    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }

    setBusy(true);
    const { data, error } = await createClient()
      .from("bookings")
      .update({
        customer_name: name,
        customer_email: mail,
        customer_instagram: insta,
        business_name: business,
        website: site || null,
        project_description: desc,
      })
      .eq("id", props.id)
      .select("id");
    setBusy(false);

    if (error || !data || data.length === 0) {
      setMessage({
        type: "error",
        text: error ? `Could not save: ${error.message}` : "Nothing was saved.",
      });
      return;
    }

    setMessage({ type: "ok", text: "Details saved." });
    router.refresh();
  }

  return (
    <Card className="p-0">
      <details className="group">
        <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
          Edit customer details
        </summary>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 border-t border-border p-5">
          <Field id="edit-name" label="Full name">
            <input
              id="edit-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field id="edit-email" label="Email">
            <input
              id="edit-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field id="edit-instagram" label="Instagram username">
            <input
              id="edit-instagram"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value.replace(/^@+/, ""))}
              className={fieldClass}
            />
          </Field>
          <Field id="edit-business" label="Business or brand">
            <input
              id="edit-business"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field id="edit-website" label="Website" optional>
            <input
              id="edit-website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field
            id="edit-description"
            label="Project description"
            hint={`${description.length}/${MAX_DESCRIPTION} characters`}
          >
            <textarea
              id="edit-description"
              rows={5}
              maxLength={MAX_DESCRIPTION}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? "Saving..." : "Save details"}
            </Button>
          </div>
        </form>
      </details>
    </Card>
  );
}