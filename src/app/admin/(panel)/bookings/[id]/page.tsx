import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  describeActivity,
  formatDateTimeUtc,
  isUuid,
} from "@/lib/admin";
import { durationLabel, formatDate, formatTime } from "@/lib/booking";
import { usd } from "@/lib/format";
import type { DurationId } from "@/types/booking";
import { InstagramIcon } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Card";
import { BookingEditForm } from "@/components/admin/BookingEditForm";
import { BookingManager } from "@/components/admin/BookingManager";
import { BookingPayments } from "@/components/admin/BookingPayments";
import { StatusBadge } from "@/components/admin/StatusBadge";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words sm:text-right">{children}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="mb-4 font-medium">{title}</h2>
      <dl className="flex flex-col gap-3 text-sm">{children}</dl>
    </Card>
  );
}

type LogRow = {
  id: string;
  admin_email: string | null;
  action: string;
  details: Record<string, string> | null;
  created_at: string;
};

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();

  const { data: booking, error } = await supabase
    .from("bookings")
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
  if (!booking) notFound();

  const { data: logData } = await supabase
    .from("activity_logs")
    .select("id,admin_email,action,details,created_at")
    .eq("entity_type", "booking")
    .eq("entity_id", booking.reference)
    .order("created_at", { ascending: false })
    .limit(10);
  const logs = (logData ?? []) as LogRow[];

  const website: string | null =
    booking.website && /^https?:\/\//i.test(booking.website) ? booking.website : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/admin/bookings"
          className="flex w-fit items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All bookings
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-mono text-2xl font-semibold">{booking.reference}</h1>
            <p className="mt-1 text-sm text-muted">
              Received {formatDateTimeUtc(booking.created_at)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.payment_status} kind="payment" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`mailto:${booking.customer_email}`}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-white/30"
          >
            <Mail className="h-4 w-4" /> Email customer
          </a>
          <a
            href={`https://www.instagram.com/${encodeURIComponent(booking.customer_instagram)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-white/30"
          >
            <InstagramIcon className="h-4 w-4" /> Open Instagram profile
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          <Section title="Service">
            <Row label="Service">{booking.service_name}</Row>
            <Row label="Package">{booking.package_name}</Row>
            <Row label="Duration">
              {durationLabel(booking.duration as DurationId, booking.custom_weeks ?? 0)}
            </Row>
            <Row label="Total">
              <span className="text-lg font-semibold">{usd(booking.total_price)}</span>{" "}
              <span className="text-muted">USD</span>
            </Row>
          </Section>

          <Section title="Customer">
            <Row label="Name">{booking.customer_name}</Row>
            <Row label="Email">{booking.customer_email}</Row>
            <Row label="Instagram">@{booking.customer_instagram}</Row>
            <Row label="Business or brand">{booking.business_name}</Row>
            <Row label="Website">
              {website ? (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  {website}
                </a>
              ) : (
                <span className="text-muted">Not provided</span>
              )}
            </Row>
          </Section>

          <Card className="p-5">
            <h2 className="mb-3 font-medium">Project</h2>
            <p className="whitespace-pre-wrap break-words text-sm text-muted">
              {booking.project_description}
            </p>
          </Card>

          <Section title="Consultation">
            <Row label="Date">{formatDate(booking.consultation_date)}</Row>
            <Row label="Time">{formatTime(booking.consultation_time)}</Row>
            <Row label="Customer timezone">{String(booking.timezone).replace(/_/g, " ")}</Row>
            <Row label="Customer prefers">
              {booking.contact_channel === "instagram" ? "Instagram DM" : "Email"}
            </Row>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <BookingManager
            id={booking.id}
            status={booking.status}
            paymentStatus={booking.payment_status}
            notes={booking.internal_notes ?? ""}
            date={booking.consultation_date}
            time={String(booking.consultation_time).slice(0, 5)}
          />

          <BookingPayments bookingId={booking.id} total={Number(booking.total_price)} />

          <BookingEditForm
            id={booking.id}
            fullName={booking.customer_name}
            email={booking.customer_email}
            instagram={booking.customer_instagram}
            businessName={booking.business_name}
            website={booking.website ?? ""}
            description={booking.project_description}
          />

          <Card className="p-5">
            <h2 className="mb-4 font-medium">History</h2>
            {logs.length === 0 ? (
              <p className="text-sm text-muted">No changes recorded yet.</p>
            ) : (
              <ul className="flex flex-col gap-3 text-sm">
                {logs.map((log) => (
                  <li key={log.id}>
                    <p>{describeActivity(log.action, booking.reference, log.details)}</p>
                    <p className="text-xs text-muted">
                      {log.admin_email ?? "Admin"} · {formatDateTimeUtc(log.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}