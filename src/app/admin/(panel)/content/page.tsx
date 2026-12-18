import { contentDefaults, getSiteContent } from "@/lib/content";
import { Card } from "@/components/ui/Card";
import { ContentEditor, type FieldDef } from "@/components/admin/ContentEditor";
import { ContentTabs } from "@/components/admin/ContentTabs";

const homeFields: FieldDef[] = [
  { kind: "text", key: "hero_badge", label: "Hero: small badge", max: 60 },
  { kind: "text", key: "hero_title", label: "Hero: headline", max: 80 },
  { kind: "text", key: "hero_description", label: "Hero: description", max: 300, multiline: true },
  { kind: "text", key: "services_title", label: "Services section: heading", max: 100 },
  { kind: "text", key: "services_description", label: "Services section: description", max: 200 },
  { kind: "text", key: "why_title", label: "Why choose us: heading", max: 100 },
  { kind: "text", key: "why_description", label: "Why choose us: description", max: 300, multiline: true },
  {
    kind: "pairs",
    key: "why_points",
    label: "Why choose us: points",
    maxItems: 6,
    titleMax: 60,
    textMax: 160,
    addLabel: "Add a point",
  },
  { kind: "text", key: "process_title", label: "Process: heading", max: 100 },
  { kind: "text", key: "process_description", label: "Process: description", max: 200 },
  {
    kind: "pairs",
    key: "process_steps",
    label: "Process: steps",
    maxItems: 6,
    titleMax: 60,
    textMax: 160,
    addLabel: "Add a step",
  },
  { kind: "text", key: "cta_title", label: "Final call to action: heading", max: 100 },
  { kind: "text", key: "cta_text", label: "Final call to action: text", max: 200 },
];

const aboutFields: FieldDef[] = [
  { kind: "text", key: "about_intro", label: "Page introduction", max: 400, multiline: true },
  { kind: "text", key: "about_what_title", label: "What we do: heading", max: 120 },
  {
    kind: "lines",
    key: "about_paragraphs",
    label: "What we do: paragraphs",
    hint: "One paragraph per line. Up to 6.",
    maxItems: 6,
    maxLen: 700,
  },
  {
    kind: "pairs",
    key: "about_values",
    label: "Our values",
    maxItems: 8,
    titleMax: 60,
    textMax: 200,
    addLabel: "Add a value",
  },
  { kind: "text", key: "about_promise_title", label: "Our promise: heading", max: 100 },
  {
    kind: "lines",
    key: "about_promises",
    label: "Our promise: points",
    hint: "One point per line. Up to 8.",
    maxItems: 8,
    maxLen: 200,
  },
];

const contactFields: FieldDef[] = [
  {
    kind: "email",
    key: "contact_email",
    label: "Contact email",
    hint: "Used on the Contact page, footer, booking emails and booking confirmations.",
  },
  {
    kind: "handle",
    key: "instagram_handle",
    label: "Instagram username",
    hint: "Without the @. Used for the Instagram link and booking messages.",
  },
  { kind: "url", key: "social_facebook_url", label: "Facebook link", hint: "Optional. Shown in the footer when filled in." },
  { kind: "url", key: "social_tiktok_url", label: "TikTok link" },
  { kind: "url", key: "social_youtube_url", label: "YouTube link" },
  { kind: "url", key: "social_x_url", label: "X link" },
  { kind: "url", key: "social_linkedin_url", label: "LinkedIn link" },
];

const footerFields: FieldDef[] = [
  { kind: "text", key: "footer_description", label: "Footer description", max: 300, multiline: true },
  { kind: "text", key: "footer_note", label: "Footer note (bottom right)", max: 100 },
];

const maintenanceFields: FieldDef[] = [
  {
    kind: "plans",
    key: "maintenance_plans",
    label: "Maintenance plans",
    hint: "Shown on the Pricing and Website Development pages.",
    maxItems: 6,
  },
  {
    kind: "lines",
    key: "maintenance_limits",
    label: "Maintenance limits",
    hint: "One limit per line. Up to 8.",
    maxItems: 8,
    maxLen: 300,
  },
];

function pick(source: Record<string, unknown>, fields: FieldDef[]) {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.key] = source[f.key];
  return out;
}

export default async function ContentPage() {
  const content = await getSiteContent();

  if (content.loadError) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold">Content</h1>
        <Card className="p-6">
          <p role="alert" className="text-sm text-danger">
            Could not load your website text: {content.loadError}. Editing is switched off so
            that nothing is overwritten by mistake. Refresh the page to try again.
          </p>
        </Card>
      </div>
    );
  }

  const current = content as unknown as Record<string, unknown>;
  const defaults = contentDefaults as unknown as Record<string, unknown>;

  const sections = [
    {
      id: "home",
      title: "Home page",
      text: "The headline, section headings and short texts on your home page.",
      fields: homeFields,
    },
    {
      id: "about",
      title: "About page",
      text: "The About Us page text, values and promises.",
      fields: aboutFields,
    },
    {
      id: "contact",
      title: "Contact and social links",
      text: "Your email and Instagram, plus optional social links.",
      fields: contactFields,
    },
    {
      id: "footer",
      title: "Footer",
      text: "The text at the bottom of every page.",
      fields: footerFields,
    },
    {
      id: "maintenance",
      title: "Maintenance plans",
      text: "The monthly website maintenance plans and their limits.",
      fields: maintenanceFields,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Content</h1>
        <p className="mt-1 text-sm text-muted">
          Edit your website text without touching code. Changes show on the website right away.
        </p>
      </div>

      <ContentTabs active="text" />

      <div className="flex flex-col gap-4">
        {sections.map((s, i) => (
          <Card key={s.id} className="p-0">
            <details open={i === 0} className="group">
              <summary className="cursor-pointer list-none px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="block font-medium">{s.title}</span>
                <span className="block text-sm text-muted">{s.text}</span>
              </summary>
              <div className="border-t border-border p-5">
                <ContentEditor
                  id={s.id}
                  fields={s.fields}
                  values={pick(current, s.fields)}
                  defaults={pick(defaults, s.fields)}
                />
              </div>
            </details>
          </Card>
        ))}
      </div>
    </div>
  );
}