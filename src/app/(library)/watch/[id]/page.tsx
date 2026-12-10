import NextLink from "next/link";
import { notFound } from "next/navigation";
import { EpisodePlayer } from "@/components/EpisodePlayer";
import { getBrightcovePlayback } from "@/lib/brightcove";
import { isAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function WatchPage({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // Admins can preview episodes of hidden series; everyone else sees only published ones (row-level security).
  const { data: episode } = await (isAdmin(user) ? createAdminClient() : supabase)
    .from("episodes")
    .select("*, series(id, series_title, collection_name, published), transcript_segments(start_ms, end_ms, text), clips(id, title, start_ms, end_ms)")
    .eq("id", id)
    .order("start_ms", { referencedTable: "transcript_segments" })
    .order("start_ms", { referencedTable: "clips" })
    .maybeSingle();
  if (!episode) notFound();

  // The user's own notes and clips, always through their client (never the admin one), so nobody sees another person's notes.
  const [{ data: notes }, { data: myClips }] = await Promise.all([
    supabase.from("notes").select("id, at_ms, body").eq("episode_id", id).eq("user_id", user!.id).order("at_ms"),
    supabase.from("user_clips").select("id, title, start_ms, end_ms").eq("episode_id", id).eq("user_id", user!.id).order("start_ms"),
  ]);

  const playback = episode.brightcove_reference_id ? await getBrightcovePlayback(episode.brightcove_reference_id) : null;

  // Details tab: only fields that have a value.
  const minutes = episode.duration_ms ? Math.round(episode.duration_ms / 60000) : null;
  const details = ([
    ["Teacher", episode.speaker],
    ["Series", episode.series?.series_title ?? episode.series?.collection_name],
    ["Message", episode.episode_number && String(episode.episode_number)],
    ["Length", minutes && `${minutes} min`],
    ["Released", episode.release_date && new Date(`${episode.release_date}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })],
    ["Product code", episode.product_code],
  ] as [string, string | null][]).filter((d): d is [string, string] => !!d[1]);

  // Summary and topics: under the player, above the clips.
  const about = (
    <>
      {episode.summary && (
        <section className="mt-8 max-w-3xl">
          <h2 className="mb-2 font-serif text-2xl text-ink">Summary</h2>
          <p className="leading-relaxed">{episode.summary}</p>
        </section>
      )}
      {episode.search_tags?.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-serif text-2xl text-ink">Topics</h2>
          <ul className="flex flex-wrap gap-2">
            {episode.search_tags.map((t: string) => (
              <li key={t}>
                <NextLink href={`/topics?t=${encodeURIComponent(t)}`} className="block rounded-full border border-line px-3 py-1 text-sm hover:border-olive">{t}</NextLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 md:px-10">
      <NextLink href="/series" className="eyebrow">
        {episode.series?.series_title ?? episode.series?.collection_name}
      </NextLink>
      {episode.series && !episode.series.published && (
        <p className="mt-3 rounded bg-[#FBF0D9] px-3 py-2 text-sm text-[#8A6110]">Preview: this series is hidden. Only admins can see it until it’s published.</p>
      )}
      <h1 className="mt-2 mb-1 font-serif text-4xl text-ink">
        {episode.episode_number ? `${episode.episode_number}. ` : ""}
        {episode.episode_title}
      </h1>
      <p className="mb-6 text-sm text-[#6B655B]">
        {[episode.speaker, episode.product_code, episode.release_date].filter(Boolean).join(" · ")}
      </p>

      {playback ? (
        <EpisodePlayer src={playback.src} poster={playback.poster} segments={episode.transcript_segments ?? []} clips={episode.clips ?? []} details={details} episodeId={episode.id} notes={notes ?? []} myClips={myClips ?? []}>
          {about}
        </EpisodePlayer>
      ) : (
        <>
          <p className="rounded border border-line p-6 text-[#6B655B]">This video isn’t available from Brightcove.</p>
          {about}
        </>
      )}
    </div>
  );
}
