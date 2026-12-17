import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDateTimeUtc, formatShortDate, isUuid } from "@/lib/admin";
import { getProjectOptions } from "@/lib/project-options";
import { Card } from "@/components/ui/Card";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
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
  if (!project) notFound();

  const options = await getProjectOptions(supabase, {
    clientId: project.client_id,
    bookingId: project.booking_id,
  });

  const client = options.clients.find((c) => c.id === project.client_id);
  const booking = options.bookings.find((b) => b.id === project.booking_id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/projects"
          className="flex w-fit items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All projects
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{project.title}</h1>
            <p className="mt-1 text-sm text-muted">
              Created {formatShortDate(project.created_at)}
              {project.deadline ? ` · Deadline ${formatShortDate(project.deadline)}` : ""}
            </p>
          </div>
          <StatusBadge status={project.status} kind="project" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <h2 className="mb-4 font-medium">Project details</h2>
          <ProjectForm
            project={{
              id: project.id,
              title: project.title,
              clientId: project.client_id ?? "",
              serviceId: project.service_id ?? "",
              bookingId: project.booking_id ?? "",
              status: project.status,
              progress: project.progress,
              deadline: project.deadline ?? "",
              notes: project.notes ?? "",
            }}
            clients={options.clients}
            services={options.services}
            bookings={options.bookings}
          />
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="mb-4 font-medium">Links</h2>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Client</dt>
                <dd className="text-right">
                  {client ? (
                    <Link
                      href={`/admin/clients/${project.client_id}`}
                      className="underline underline-offset-4"
                    >
                      {client.label}
                    </Link>
                  ) : (
                    <span className="text-muted">None</span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Booking</dt>
                <dd className="text-right">
                  {booking ? (
                    <Link
                      href={`/admin/bookings/${project.booking_id}`}
                      className="underline underline-offset-4"
                    >
                      {booking.label.split(" · ")[0]}
                    </Link>
                  ) : (
                    <span className="text-muted">None</span>
                  )}
                </dd>
              </div>
              {project.completed_at && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Completed</dt>
                  <dd>{formatDateTimeUtc(project.completed_at)}</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}