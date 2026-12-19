"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let mounted = false;
const hasMounted = () => mounted;
const markMounted = () => {
  mounted = true;
};

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const animate = hasMounted() && !pathname.startsWith("/admin");

  useEffect(() => {
    markMounted();
  }, []);

  return <div className={animate ? "animate-page-in" : undefined}>{children}</div>;
}