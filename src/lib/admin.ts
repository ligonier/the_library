import type { User } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { allPages, iconik } from "../../scripts/sync-iconik.mjs";
import { createClient } from "@/lib/supabase/server";

// The admin page lists only this Iconik collection ("Products") and its sub-collections.
export const PRODUCTS_COLLECTION_ID = "d31d2d82-e1df-11f1-bd11-ead90a10754f";

type Collection = { id: string; title: string; parent_id: string; ancestor_collections?: string[] };

export const isAdmin = (user: User | null) => user?.app_metadata?.role === "admin";

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!isAdmin(user)) notFound(); // hide the page from non-admins
}

const children = (parentIds: string[]): Promise<Collection[]> =>
  allPages((page: number) =>
    iconik(`/search/v1/search/?per_page=100&page=${page}`, {
      doc_types: ["collections"],
      query: parentIds.map((id) => `parent_id:${id}`).join(" OR "),
    }),
  );

// Products > category (Teaching Series, National, ...) > series. Each series collection is one publishable unit.
export async function listProductSeries() {
  const categories = (await children([PRODUCTS_COLLECTION_ID])).sort((a, b) => a.title.localeCompare(b.title));
  const series = categories.length ? await children(categories.map((c) => c.id)) : [];
  return categories.map((c) => ({
    ...c,
    series: series.filter((s) => s.parent_id === c.id).sort((a, b) => a.title.localeCompare(b.title)),
  }));
}

// Guards the server actions: the id must be a collection inside Products.
export async function getProductCollection(id: string): Promise<Collection> {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error("Not a collection id");
  const [c] = (await iconik("/search/v1/search/", { doc_types: ["collections"], query: `id:${id}` })).objects ?? [];
  if (!c?.ancestor_collections?.includes(PRODUCTS_COLLECTION_ID)) throw new Error("That collection is not in Products");
  return c;
}
