import type { SupabaseClient } from "@supabase/supabase-js";

export type Option = { id: string; label: string };

export async function getProjectOptions(
  supabase: SupabaseClient,
  current?: { clientId?: string | null; bookingId?: string | null }
) {
  const [clientsRes, servicesRes, bookingsRes] = await Promise.all([
    supabase
      .from("clients")
      .select("id,full_name")
      .eq("is_archived", false)
      .order("full_name")
      .limit(500),
    supabase.from("services").select("id,name").order("sort_order"),
    supabase
      .from("bookings")
      .select("id,reference,customer_name,service_name")
      .not("status", "in", "(cancelled,rejected)")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const clients: Option[] = (clientsRes.data ?? []).map(
    (c: { id: string; full_name: string }) => ({ id: c.id, label: c.full_name })
  );
  const services: Option[] = (servicesRes.data ?? []).map(
    (s: { id: string; name: string }) => ({ id: s.id, label: s.name })
  );
  const bookings: Option[] = (bookingsRes.data ?? []).map(
    (b: { id: string; reference: string; customer_name: string; service_name: string }) => ({
      id: b.id,
      label: `${b.reference} · ${b.customer_name} · ${b.service_name}`,
    })
  );

  // Keep the currently linked client and booking selectable even if archived or closed
  if (current?.clientId && !clients.some((c) => c.id === current.clientId)) {
    const { data } = await supabase
      .from("clients")
      .select("id,full_name")
      .eq("id", current.clientId)
      .maybeSingle();
    if (data) clients.push({ id: data.id, label: `${data.full_name} (archived)` });
  }
  if (current?.bookingId && !bookings.some((b) => b.id === current.bookingId)) {
    const { data } = await supabase
      .from("bookings")
      .select("id,reference,customer_name,service_name")
      .eq("id", current.bookingId)
      .maybeSingle();
    if (data) {
      bookings.push({
        id: data.id,
        label: `${data.reference} · ${data.customer_name} · ${data.service_name}`,
      });
    }
  }

  return { clients, services, bookings };
}