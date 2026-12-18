import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { ContentTabs } from "@/components/admin/ContentTabs";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { TestimonialForm } from "@/components/admin/TestimonialForm";

type Row = {
  id: string;
  author_name: string;
  author_role: string | null;
  quote: string;
  confirmed_real: boolean;
  is_published: boolean;
  sort_order: number;
};

export default async function TestimonialsAdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("testimonials")
    .select("id,author_name,author_role,quote,confirmed_real,is_published,sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const rows = (data ?? []) as Row[];
  const ids = rows.map((r) => r.id);
  const nextSort = rows.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Content</h1>
        <p className="mt-1 text-sm text-muted">
          Only add feedback that a real client gave you, with their permission. The section
          stays hidden on your website until at least one testimonial is published.
        </p>
      </div>

      <ContentTabs active="testimonials" />

      <Card className="p-0">
        <details className="group">
          <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            + Add a testimonial
          </summary>
          <div className="border-t border-border p-5">
            <TestimonialForm nextSort={nextSort} />
          </div>
        </details>
      </Card>

      {error ? (
        <Card className="p-6">
          <p role="alert" className="text-sm text-danger">
            {error.message}
          </p>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium">No testimonials yet.</p>
          <p className="mt-1 text-sm text-muted">
            That is fine. Add them once real clients give you feedback.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((t, i) => (
            <div key={t.id} className="flex items-start gap-2">
              <details className="group min-w-0 flex-1 rounded-2xl border border-border bg-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 truncate font-medium">{t.author_name}</span>
                  <span
                    className={
                      t.is_published
                        ? "shrink-0 rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"
                        : "shrink-0 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
                    }
                  >
                    {t.is_published ? "Published" : "Hidden"}
                  </span>
                </summary>
                <div className="border-t border-border p-5">
                  <TestimonialForm
                    testimonial={{
                      id: t.id,
                      authorName: t.author_name,
                      authorRole: t.author_role ?? "",
                      quote: t.quote,
                      confirmed: t.confirmed_real,
                      published: t.is_published,
                    }}
                  />
                </div>
              </details>
              <ReorderButtons ids={ids} index={i} kind="testimonials" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}