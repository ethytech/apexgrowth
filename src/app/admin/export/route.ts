import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import { toCsv, type Cell } from "@/lib/csv";
import { isDateString, related } from "@/lib/admin";

type Obj = Record<string, unknown>;

const TYPES = ["bookings", "payments", "expenses", "clients"] as const;
type ExportType = (typeof TYPES)[number];

const v = (row: Obj, key: string) => row[key] as Cell;

export async function GET(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Please sign in.", { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") return new NextResponse("Not allowed.", { status: 403 });

  const params = new URL(request.url).searchParams;
  const type = params.get("type") as ExportType | null;
  if (!type || !TYPES.includes(type)) {
    return new NextResponse("Unknown export type.", { status: 400 });
  }

  const fromRaw = params.get("from") ?? "";
  const toRaw = params.get("to") ?? "";
  const from = isDateString(fromRaw) ? fromRaw : "";
  const to = isDateString(toRaw) ? toRaw : "";

  let header: string[] = [];
  let table: Cell[][] = [];
  let failure: string | null = null;

  if (type === "bookings") {
    const res = await fetchAll<Obj>((a, b) => {
      let q = supabase
        .from("bookings")
        .select(
          "reference,created_at,status,payment_status,service_name,package_name,duration,custom_weeks,total_price,customer_name,customer_email,customer_instagram,business_name,website,consultation_date,consultation_time,timezone,contact_channel,internal_notes"
        );
      if (from) q = q.gte("created_at", from);
      if (to) q = q.lte("created_at", `${to}T23:59:59.999Z`);
      return q.order("created_at", { ascending: false }).order("reference").range(a, b);
    });
    failure = res.error;
    header = [
      "Reference", "Received (UTC)", "Status", "Payment status", "Service", "Package",
      "Duration", "Custom weeks", "Total (USD)", "Customer", "Email", "Instagram",
      "Business", "Website", "Consultation date", "Consultation time", "Timezone",
      "Contact channel", "Internal notes",
    ];
    table = res.rows.map((r) => [
      v(r, "reference"), v(r, "created_at"), v(r, "status"), v(r, "payment_status"),
      v(r, "service_name"), v(r, "package_name"), v(r, "duration"), v(r, "custom_weeks"),
      v(r, "total_price"), v(r, "customer_name"), v(r, "customer_email"),
      v(r, "customer_instagram"), v(r, "business_name"), v(r, "website"),
      v(r, "consultation_date"), v(r, "consultation_time"), v(r, "timezone"),
      v(r, "contact_channel"), v(r, "internal_notes"),
    ]);
  }

  if (type === "payments") {
    const res = await fetchAll<Obj>((a, b) => {
      let q = supabase
        .from("payments")
        .select("paid_at,kind,amount,method,note,bookings(reference,customer_name)");
      if (from) q = q.gte("paid_at", from);
      if (to) q = q.lte("paid_at", to);
      return q.order("paid_at", { ascending: false }).order("id").range(a, b);
    });
    failure = res.error;
    header = ["Date", "Type", "Amount (USD)", "Method", "Note", "Booking", "Customer"];
    table = res.rows.map((r) => {
      const ref = related(r.bookings as Obj | Obj[] | null);
      return [
        v(r, "paid_at"), v(r, "kind"), v(r, "amount"), v(r, "method"), v(r, "note"),
        ref ? v(ref, "reference") : "", ref ? v(ref, "customer_name") : "",
      ];
    });
  }

  if (type === "expenses") {
    const res = await fetchAll<Obj>((a, b) => {
      let q = supabase.from("expenses").select("spent_at,category,description,amount");
      if (from) q = q.gte("spent_at", from);
      if (to) q = q.lte("spent_at", to);
      return q.order("spent_at", { ascending: false }).order("id").range(a, b);
    });
    failure = res.error;
    header = ["Date", "Category", "Description", "Amount (USD)"];
    table = res.rows.map((r) => [
      v(r, "spent_at"), v(r, "category"), v(r, "description"), v(r, "amount"),
    ]);
  }

  if (type === "clients") {
    const res = await fetchAll<Obj>((a, b) => {
      let q = supabase
        .from("clients")
        .select("created_at,full_name,email,instagram,business_name,website,is_archived,notes");
      if (from) q = q.gte("created_at", from);
      if (to) q = q.lte("created_at", `${to}T23:59:59.999Z`);
      return q.order("created_at", { ascending: false }).order("id").range(a, b);
    });
    failure = res.error;
    header = ["Added (UTC)", "Name", "Email", "Instagram", "Business", "Website", "Archived", "Notes"];
    table = res.rows.map((r) => [
      v(r, "created_at"), v(r, "full_name"), v(r, "email"), v(r, "instagram"),
      v(r, "business_name"), v(r, "website"), v(r, "is_archived"), v(r, "notes"),
    ]);
  }

  if (failure) return new NextResponse(`Could not export: ${failure}`, { status: 500 });

  await supabase.from("activity_logs").insert({
    admin_id: user.id,
    admin_email: user.email,
    action: "export_csv",
    entity_type: "export",
    entity_id: type,
    details: { rows: table.length },
  });

  const day = new Date().toISOString().slice(0, 10);

  return new NextResponse(toCsv(header, table), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="apexgrowth-${type}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}