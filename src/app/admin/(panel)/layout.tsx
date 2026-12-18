import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { AdminShell } from "@/components/admin/AdminShell";
import { SignOutButton } from "@/components/admin/SignOutButton";

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <Container className="py-16">
      <Card className="mx-auto flex max-w-md flex-col gap-4 p-8">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-sm text-muted">{text}</p>
        <SignOutButton />
      </Card>
    </Container>
  );
}

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return <Notice title="Database error" text={error.message} />;
  }

  if (profile?.role !== "admin") {
    return (
      <Notice
        title="No admin access"
        text={`You are signed in as ${user.email}, but this account is not an administrator.`}
      />
    );
  }

  const [newBookings, newInquiries] = await Promise.all([
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  return (
    <AdminShell
      email={user.email ?? ""}
      newBookings={newBookings.count ?? 0}
      newInquiries={newInquiries.count ?? 0}
    >
      {children}
    </AdminShell>
  );
}