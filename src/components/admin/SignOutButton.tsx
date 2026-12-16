"use client";

import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function SignOutButton() {
  async function signOut() {
    await createClient().auth.signOut();
    window.location.assign("/admin/login");
  }

  return (
    <Button variant="secondary" onClick={signOut}>
      Sign out <LogOut className="h-4 w-4" />
    </Button>
  );
}