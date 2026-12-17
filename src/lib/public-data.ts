import { loadCatalog } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase/public";

export async function getPublicCatalog() {
  return loadCatalog(createPublicClient());
}