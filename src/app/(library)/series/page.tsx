import NextLink from "next/link";
import { createClient } from "@/lib/supabase/server";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function SeriesPage() {
  const supabase = await createClient();
  const { data: series } = await supabase
    .from("series")
    .select("id, collection_name, series_title, description, episodes(id, episode_number, episode_title, duration_ms)")
    .order("series_title")
    .order("episode_number", { referencedTable: "episodes" });

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      <div className="eyebrow">Teaching series</div>
      <h1 className="mt-3 mb-8 font-serif text-4xl text-ink">Series</h1>
      {!series?.length && <p className="text-[#6B655B]">No series are published yet. An admin can publish them from the Admin page.</p>}
      <div className="grid gap-10">
        {series?.map((s) => (
          <section key={s.id}>
            <h2 className="font-serif text-3xl text-ink">{s.series_title ?? s.collection_name}</h2>
            {s.description && <p className="mt-2 mb-4 max-w-3xl leading-relaxed">{s.description}</p>}
            <ol className="grid gap-1">
              {s.episodes.map((e) => (
                <li key={e.id}>
                  <NextLink href={`/watch/${e.id}`} className="flex gap-3 rounded px-2 py-2 hover:bg-cream">
                    <span className="w-6 text-olive">{e.episode_number}</span>
                    <span className="flex-1 text-ink">{e.episode_title}</span>
                    {e.duration_ms && <span className="text-sm tabular-nums text-[#6B655B]">{Math.round(e.duration_ms / 60000)} min</span>}
                  </NextLink>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
