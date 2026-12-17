import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatShortDate, isUuid } from "@/lib/admin";
import { usd } from "@/lib/format";
import { InstagramIcon } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Card";
import { ArchiveButton } from "@/components/admin/ArchiveButton";
import { ClientForm } from "@/components/admin/ClientForm";
import { StatusBadge } from "@/components/admin/StatusBadge";

type BookingRow = {
  id: string;
  reference: string;
  service_name: string;
  package_name: string;
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
};

type ProjectRow = {
  id: string;
  title: string;
  status: string;
  progress: number;
};

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="flex flex-col gap-1 p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </Card>
  );
}

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();

  const { data: client, error } = await supabase
    .from("clients")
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
  if (!client) notFound();

  const [bookingsRes, projectsRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("id,reference,service_name,package_name,total_price,status,payment_status,created_at")
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id,title,status,progress")
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const bookings = (bookingsRes.data ?? []) as BookingRow[];
  const projects = (projectsRes.data ?? []) as ProjectRow[];

  const totalBooked = bookings
    .filter((b) => b.status !== "cancelled" && b.status !== "rejected")
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/clients"
          className="flex w-fit items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All clients
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{client.full_name}</h1>
            <p className="mt-1 text-sm text-muted">
              {client.business_name ? `${client.business_name} · ` : ""}
              Added {formatShortDate(client.created_at)}
            </p>
          </div>
          {client.is_archived && (
            <span className="rounded-full border border-border px-3 py-1 text-xs text-muted">
              Archived
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`mailto:${client.email}`}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-white/30"
          >
            <Mail className="h-4 w-4" /> Email client
          </a>
          {client.instagram && (
            <a
              href={`https://www.instagram.com/${encodeURIComponent(client.instagram)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-white/30"
            >
              <InstagramIcon className="h-4 w-4" /> Open Instagram profile
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Stat label="Bookings" value={bookings.length} />
        <Stat label="Total booked" value={usd(totalBooked)} />
        <Stat label="Projects" value={projects.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="mb-4 font-medium">Booking history</h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-muted">No bookings yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {bookings.map((b) => (
                  <li key={b.id}>
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs">{b.reference}</p>
                        <p className="truncate text-xs text-muted">
                          {b.service_name} · {b.package_name} · {formatShortDate(b.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-muted">{usd(b.total_price)}</span>
                        <StatusBadge status={b.status} />
                        <StatusBadge status={b.payment_status} kind="payment" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-medium">Projects</h2>
            {projects.length === 0 ? (
              <p className="text-sm text-muted">No projects for this client yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {projects.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <span className="truncate">{p.title}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted">{p.progress}%</span>
                        <StatusBadge status={p.status} kind="project" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="mb-4 font-medium">Client details</h2>
            <ClientForm
              client={{
                id: client.id,
                fullName: client.full_name,
                email: client.email,
                instagram: client.instagram ?? "",
                businessName: client.business_name ?? "",
                website: client.website ?? "",
                notes: client.notes ?? "",
              }}
            />
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-medium">Archive</h2>
            <p className="mb-4 text-sm text-muted">
              Archiving hides a client from your main list. Their bookings and history are
              kept, and you can restore them anytime.
            </p>
            <ArchiveButton id={client.id} archived={client.is_archived} />
          </Card>
        </div>
      </div>
    </div>
  );
}