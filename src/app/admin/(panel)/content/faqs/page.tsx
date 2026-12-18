import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { ContentTabs } from "@/components/admin/ContentTabs";
import { FaqForm } from "@/components/admin/FaqForm";
import { ReorderButtons } from "@/components/admin/ReorderButtons";

type Row = {
  id: string;
  question: string;
  answer: string;
  is_published: boolean;
  sort_order: number;
};

export default async function FaqsAdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("faqs")
    .select("id,question,answer,is_published,sort_order")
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
          Your FAQs appear on the FAQ page, and the first four on the home page.
        </p>
      </div>

      <ContentTabs active="faqs" />

      <Card className="p-0">
        <details className="group">
          <summary className="cursor-pointer list-none px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            + Add a FAQ
          </summary>
          <div className="border-t border-border p-5">
            <FaqForm nextSort={nextSort} />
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
        <Card className="p-10 text-center text-sm text-muted">No FAQs yet.</Card>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((f, i) => (
            <div key={f.id} className="flex items-start gap-2">
              <details className="group min-w-0 flex-1 rounded-2xl border border-border bg-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 truncate font-medium">{f.question}</span>
                  {!f.is_published && (
                    <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] text-muted">
                      Hidden
                    </span>
                  )}
                </summary>
                <div className="border-t border-border p-5">
                  <FaqForm
                    faq={{
                      id: f.id,
                      question: f.question,
                      answer: f.answer,
                      published: f.is_published,
                    }}
                  />
                </div>
              </details>
              <ReorderButtons ids={ids} index={i} kind="faqs" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}