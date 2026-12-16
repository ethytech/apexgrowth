import { Logo } from "@/components/layout/Logo";
import { Card } from "@/components/ui/Card";
import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-5 py-12">
      <Logo />
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-xl font-semibold">Admin sign in</h1>
        <p className="mb-6 mt-1 text-sm text-muted">
          Authorized administrators only.
        </p>
        <LoginForm />
      </Card>
    </main>
  );
}