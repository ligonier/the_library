import NextLink from "next/link";
import { countTopics, getTaggedEpisodes, hasTopic } from "@/lib/topics";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

const pill = "rounded-full border border-line px-3 py-1 text-sm hover:border-olive";

export default async function TopicsPage({ searchParams }: PageProps<"/topics">) {
  const { t, q } = await searchParams;
  const topic = typeof t === "string" ? t : null;
  const query = typeof q === "string" ? q.trim() : "";
  const episodes = await getTaggedEpisodes();

  if (topic) {
    const matches = episodes.filter((e) => hasTopic(e, topic));
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
        <NextLink href="/topics" className="eyebrow">All topics</NextLink>
        <h1 className="mt-3 mb-2 font-serif text-4xl text-ink">{topic}</h1>
        <p className="mb-8 text-[#6B655B]">{matches.length ? `${matches.length} ${matches.length === 1 ? "episode" : "episodes"}` : "No published episodes on this topic yet."}</p>
        <ol className="grid gap-1">
          {matches.map((e) => (
            <li key={e.id} className="border-t border-line py-3">
              <NextLink href={`/watch/${e.id}`} className="group block">
                <div className="eyebrow">{e.series?.series_title ?? e.series?.collection_name}</div>
                <div className="mt-1 font-serif text-xl text-ink group-hover:text-olive">
                  {e.episode_number ? `${e.episode_number}. ` : ""}
                  {e.episode_title}
                </div>
              </NextLink>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {e.search_tags.filter((x) => x.toLowerCase() !== topic.toLowerCase()).map((x) => (
                  <NextLink key={x} href={`/topics?t=${encodeURIComponent(x)}`} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-[#6B655B] hover:border-olive">{x}</NextLink>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const topics = countTopics(episodes).filter((x) => x.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      <div className="eyebrow">Explore by topic</div>
      <h1 className="mt-3 mb-6 font-serif text-4xl text-ink">Topics</h1>
      <form className="mb-8 flex h-12 max-w-md items-center rounded-full border border-line bg-white px-5">
        <input name="q" defaultValue={query} aria-label="Find a topic" placeholder="Find a topic, like Grace or Prayer" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </form>
      {!topics.length && <p className="text-[#6B655B]">{query ? `No topics match “${query}”.` : "No topics yet. They appear as series are published."}</p>}
      <div className="flex flex-wrap gap-2">
        {topics.map((x) => (
          <NextLink key={x.name} href={`/topics?t=${encodeURIComponent(x.name)}`} className={pill}>
            {x.name} <span className="text-[#6B655B]">{x.count}</span>
          </NextLink>
        ))}
      </div>
    </div>
  );
}
