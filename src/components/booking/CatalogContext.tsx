"use client";

import { createContext, useContext } from "react";
import type { BookingCatalog } from "@/types/booking";

const CatalogContext = createContext<BookingCatalog | null>(null);

export function CatalogProvider({
  catalog,
  children,
}: {
  catalog: BookingCatalog;
  children: React.ReactNode;
}) {
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): BookingCatalog {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside CatalogProvider");
  return catalog;
}