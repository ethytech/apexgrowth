"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Briefcase,
  CalendarDays,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/Logo";
import { SignOutButton } from "./SignOutButton";

const items = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarDays },
  { label: "Clients", href: "/admin/clients", icon: Users },
  { label: "Projects", href: "/admin/projects", icon: Briefcase },
  { label: "Services", href: "/admin/services", icon: Layers },
  { label: "Finance", href: "/admin/finance", icon: Wallet },
  { label: "Reports", href: "/admin/reports", icon: TrendingUp },
  { label: "Portfolio", href: "/admin/portfolio", icon: Images },
  { label: "Content", href: "/admin/content", icon: FileText },
  { label: "Inbox", href: "/admin/inbox", icon: Inbox },
  { label: "Activity", href: "/admin/activity", icon: Activity },
];

export function AdminShell({
  email,
  newBookings,
  newInquiries,
  children,
}: {
  email: string;
  newBookings: number;
  newInquiries: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const badges: Record<string, number> = {
    "/admin/bookings": newBookings,
    "/admin/inbox": newInquiries,
  };

  const sidebar = (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <div className="px-2 pt-2">
        <Logo />
      </div>

      <nav aria-label="Admin" className="flex flex-col gap-1">
        {items.map(({ label, href, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          const badge = badges[href] ?? 0;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-card-hover text-foreground"
                  : "text-muted hover:bg-card hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {badge > 0 && (
                <span className="rounded-full bg-foreground px-2 py-0.5 text-xs font-medium text-background">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ExternalLink className="h-4 w-4" /> View website
        </Link>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted">Signed in as</p>
          <p className="truncate text-sm">{email}</p>
        </div>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block">
        {sidebar}
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-border bg-surface">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-border"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-6xl p-5 sm:p-8">{children}</main>
    </div>
  );
}