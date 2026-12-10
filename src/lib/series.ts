import { CATEGORIES } from "@/lib/admin";
import { getBrightcovePlayback } from "@/lib/brightcove";
import { createClient } from "@/lib/supabase/server";

// A series' category is its bucket in CATEGORIES (matched by Iconik collection id), so the table needs no category column.
// Row-level security already limits signed-in readers to published series; the filter keeps that true for any client.
export async function getPublishedSeries(category: string) {
  const ids = CATEGORIES.find((c) => c.title === category)?.series.map((s) => s.id) ?? [];
  if (!ids.length) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("series")
    .select("id, collection_name, series_title, description, episodes(id, episode_number, episode_title, speaker, duration_ms, brightcove_reference_id)")
    .in("iconik_collection_id", ids)
    .eq("published", true)
    // Teaching series A–Z by title; conferences newest year first (their collection names are years).
    .order(category === "Teaching Series" ? "series_title" : "collection_name", { ascending: category === "Teaching Series" })
    .order("episode_number", { referencedTable: "episodes" });

  // Artwork: the Brightcove poster of the series' first episode.
  // shortcut: one uncached Brightcove call per series on each visit; store the poster URL during sync once there are dozens of series.
  return Promise.all(
    (data ?? []).map(async (s) => {
      const ref = s.episodes.find((e) => e.brightcove_reference_id)?.brightcove_reference_id;
      return { ...s, poster: ref ? ((await getBrightcovePlayback(ref))?.poster ?? null) : null };
    }),
  );
}

export type PublishedSeries = Awaited<ReturnType<typeof getPublishedSeries>>[number];
