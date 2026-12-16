import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SignOutButton } from "@/components/admin/SignOutButton";

export default async function AdminHome() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { count, error } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true });

  return (
    <Container className="py-16">
      <Card className="mx-auto flex max-w-md flex-col gap-4 p-8">
        <h1 className="text-xl font-semibold">Admin connected</h1>

        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error.message}
          </p>
        ) : (
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Signed in as</dt>
              <dd className="break-all text-right">{user?.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Bookings in database</dt>
              <dd>{count ?? 0}</dd>
            </div>
          </dl>
        )}

        <SignOutButton />
      </Card>
    </Container>
  );
}