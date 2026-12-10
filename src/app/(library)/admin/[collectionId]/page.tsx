import NextLink from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { getBrightcovePlayback } from "@/lib/brightcove";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false; // live data on every visit, like the rest of /admin

// Readiness check for one synced series: every episode should play from Brightcove and have a transcript and a summary.
export default async function AdminSeriesPage({ params }: PageProps<"/admin/[collectionId]">) {
  await requireAdmin();
  const { collectionId } = await params;
  const { data: series } = await createAdminClient()
    .from("series")
    .select("collection_name, series_title, published, synced_at, episodes(id, iconik_asset_id, episode_number, episode_title, summary, brightcove_reference_id, transcript_segments(count))")
    .eq("iconik_collection_id", collectionId)
    .order("episode_number", { referencedTable: "episodes" })
    .maybeSingle();
  if (!series) notFound();

  const episodes = await Promise.all(
    series.episodes.map(async (e) => {
      const warnings = [];
      if (!e.brightcove_reference_id) warnings.push("No Brightcove reference ID");
      else if (!(await getBrightcovePlayback(e.brightcove_reference_id))) warnings.push(`Brightcove can't find ${e.brightcove_reference_id}`);
      if (!e.transcript_segments[0]?.count) warnings.push("No transcript");
      if (!e.summary) warnings.push("No summary");
      return { ...e, warnings };
    }),
  );
  const ready = episodes.filter((e) => !e.warnings.length).length;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      <NextLink href="/admin" className="eyebrow">Admin</NextLink>
      <h1 className="mt-3 mb-1 font-serif text-4xl text-ink">{series.series_title ?? series.collection_name}</h1>
      <p className="mb-8 text-sm text-[#6B655B]">
        <a href={`https://app.iconik.io/collection/${collectionId}`} target="_blank" rel="noreferrer" className="text-olive hover:underline">{series.collection_name} in Iconik ↗</a> · {series.published ? "Published" : "Hidden"} · {ready} of {episodes.length} episodes ready · synced{" "}
        {new Date(series.synced_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
      </p>
      <ol className="grid gap-1">
        {episodes.map((e) => (
          <li key={e.id} className="flex gap-3 border-t border-line py-2">
            <span className="w-6 text-olive">{e.episode_number}</span>
            <NextLink href={`/watch/${e.id}`} className="flex-1 text-ink hover:text-olive">{e.episode_title}</NextLink>
            <a href={`https://app.iconik.io/asset/${e.iconik_asset_id}`} target="_blank" rel="noreferrer" className="text-[11px] font-extrabold uppercase tracking-[.1em] text-olive hover:underline">Iconik ↗</a>
            <span className={e.warnings.length ? "text-sm text-[#A4442B]" : "text-sm text-[#6B655B]"}>
              {e.warnings.length ? e.warnings.join(" · ") : "Ready"}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
