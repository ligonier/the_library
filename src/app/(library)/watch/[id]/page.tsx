import NextLink from "next/link";
import { notFound } from "next/navigation";
import { EpisodePlayer } from "@/components/EpisodePlayer";
import { getBrightcovePlayback } from "@/lib/brightcove";
import { createClient } from "@/lib/supabase/server";

export default async function WatchPage({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: episode } = await supabase
    .from("episodes")
    .select("*, series(id, series_title, collection_name), transcript_segments(start_ms, end_ms, text)")
    .eq("id", id)
    .order("start_ms", { referencedTable: "transcript_segments" })
    .maybeSingle();
  if (!episode) notFound();

  const playback = episode.brightcove_reference_id ? await getBrightcovePlayback(episode.brightcove_reference_id) : null;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 md:px-10">
      <NextLink href="/series" className="eyebrow">
        {episode.series?.series_title ?? episode.series?.collection_name}
      </NextLink>
      <h1 className="mt-2 mb-1 font-serif text-4xl text-ink">
        {episode.episode_number ? `${episode.episode_number}. ` : ""}
        {episode.episode_title}
      </h1>
      <p className="mb-6 text-sm text-[#6B655B]">
        {[episode.speaker, episode.product_code, episode.release_date].filter(Boolean).join(" · ")}
      </p>

      {playback ? (
        <EpisodePlayer src={playback.src} poster={playback.poster} segments={episode.transcript_segments ?? []} />
      ) : (
        <p className="rounded border border-line p-6 text-[#6B655B]">This video isn’t available from Brightcove.</p>
      )}

      {episode.summary && (
        <section className="mt-8 max-w-3xl">
          <h2 className="mb-2 font-serif text-2xl text-ink">Summary</h2>
          <p className="leading-relaxed">{episode.summary}</p>
        </section>
      )}
      {episode.topics?.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-serif text-2xl text-ink">Topics</h2>
          <ul className="flex flex-wrap gap-2">
            {episode.topics.map((t: string) => (
              <li key={t} className="rounded-full border border-line px-3 py-1 text-sm">{t}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
