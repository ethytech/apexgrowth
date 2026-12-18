import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/admin";
import { Card } from "@/components/ui/Card";
import { PortfolioForm } from "@/components/admin/PortfolioForm";

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();

  const { data: item, error } = await supabase
    .from("portfolio")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      </Card>
    );
  }
  if (!item) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/portfolio"
          className="flex w-fit items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All projects
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{item.title}</h1>
            <p className="mt-1 text-sm text-muted">
              <span className="font-mono">{item.slug}</span>
            </p>
          </div>
          <span
            className={
              item.is_published
                ? "rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"
                : "rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted"
            }
          >
            {item.is_published ? "Published" : "Hidden"}
          </span>
        </div>
      </div>

      <Card className="p-5 sm:p-6">
        <PortfolioForm
          item={{
            id: item.id,
            slug: item.slug,
            title: item.title,
            kind: item.kind ?? "",
            description: item.description ?? "",
            projectType: item.project_type,
            published: item.is_published,
            imageUrl: item.image_url ?? null,
            imagePath: item.image_path ?? null,
          }}
        />
      </Card>
    </div>
  );
}