import NextLink from "next/link";
import { PageHero } from "@/components/SeriesShowcase";
import { NEW_TESTAMENT, OLD_TESTAMENT } from "@/lib/catalog";
import { countTopics, getTaggedEpisodes, hasTopic, type TaggedEpisode } from "@/lib/topics";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

type Topic = { name: string; count: number };

const muted = "text-[#6B655B]";
const chip = "inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E3DED3] bg-white px-3.5 text-[13px] text-[#333] transition hover:border-olive hover:text-olive";
const href = (topic: string) => `/topics?t=${encodeURIComponent(topic)}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const seriesName = (e: TaggedEpisode) => e.series?.series_title ?? e.series?.collection_name ?? "";

export default async function TopicsPage({ searchParams }: PageProps<"/topics">) {
  const { t, q } = await searchParams;
  const episodes = await getTaggedEpisodes();
  if (typeof t === "string") return <TopicDetail topic={t} episodes={episodes} />;

  const query = typeof q === "string" ? q.trim() : "";
  const all = countTopics(episodes);
  const matches = all.filter((x) => x.name.toLowerCase().includes(query.toLowerCase()));
  const books = [...OLD_TESTAMENT, ...NEW_TESTAMENT].flatMap((b) => all.find((x) => x.name.toLowerCase() === b.toLowerCase()) ?? []);

  return (
    <>
      <PageHero eyebrow="Explore by topic" title="Every topic, every message.">
        <p className="mb-8 max-w-xl text-lg leading-relaxed">
          {all.length ? `${all.length} topics across ${plural(episodes.length, "message")}. Pick one to see every message that teaches on it.` : "Topics appear here as series are published."}
        </p>
        <form className="flex h-14 max-w-xl items-center gap-3 rounded-full border border-[#E3DED3] bg-white px-5 shadow-[0_2px_14px_rgba(16,11,0,.06)]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#647A1C" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input name="q" defaultValue={query} aria-label="Find a topic" placeholder="Find a topic, like Grace or Prayer" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
          {query && <NextLink href="/topics" className="text-[11px] font-extrabold uppercase tracking-[.1em] text-olive">Clear</NextLink>}
        </form>
      </PageHero>

      <div className="mx-auto grid max-w-[1280px] gap-16 px-6 py-14 md:px-10">
        {query ? (
          <section>
            <h2 className="mb-8 font-serif text-3xl text-ink">
              {matches.length ? `${plural(matches.length, "topic")} matching “${query}”` : `No topics match “${query}”.`}
            </h2>
            <AtoZ topics={matches} />
          </section>
        ) : (
          all.length > 0 && (
            <>
              <section>
                <SectionHead title="Most taught" note="The topics that come up in the most messages" />
                <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
                  {all.slice(0, 8).map((x) => {
                    const series = [...new Set(episodes.filter((e) => hasTopic(e, x.name)).map(seriesName))];
                    return (
                      <NextLink key={x.name} href={href(x.name)} className="group rounded border border-[#ECE7DC] bg-cream p-5 transition hover:border-olive">
                        <div className="eyebrow">{plural(x.count, "message")}</div>
                        <div className="mt-2 mb-3 font-serif text-[22px] leading-snug text-ink group-hover:text-olive">{x.name}</div>
                        <div className={`line-clamp-2 text-[13px] ${muted}`}>
                          {series.join(" · ")}
                        </div>
                      </NextLink>
                    );
                  })}
                </div>
              </section>

              {books.length > 0 && (
                <section>
                  <SectionHead title="By book of the Bible" note="Books that messages are tagged with, in canonical order" />
                  <div className="flex flex-wrap gap-2">
                    {books.map((x) => (
                      <NextLink key={x.name} href={href(x.name)} className={chip}>
                        {x.name} <span className={muted}>{x.count}</span>
                      </NextLink>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <SectionHead title="All topics A–Z" />
                <AtoZ topics={all} />
              </section>
            </>
          )
        )}
      </div>
    </>
  );
}

function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="font-serif text-3xl text-ink">{title}</h2>
      {note && <span className={`text-sm ${muted}`}>{note}</span>}
    </div>
  );
}

// An index, like the back of a book: a letter bar, then each letter's topics in columns.
function AtoZ({ topics }: { topics: Topic[] }) {
  const groups = new Map<string, Topic[]>();
  for (const x of [...topics].sort((a, b) => a.name.localeCompare(b.name))) {
    const letter = /[a-z]/i.test(x.name[0]) ? x.name[0].toUpperCase() : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), x]);
  }
  const letters = [...groups.keys()].sort((a, b) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)));
  if (!letters.length) return null;

  return (
    <>
      <nav aria-label="Jump to letter" className="sticky top-0 z-10 -mx-2 mb-4 flex flex-wrap gap-1 border-b border-line bg-white/95 px-2 py-3 backdrop-blur">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="flex size-8 items-center justify-center rounded text-[13px] font-extrabold text-olive hover:bg-cream">{l}</a>
        ))}
      </nav>
      {letters.map((l) => (
        <div key={l} id={`letter-${l}`} className="grid scroll-mt-20 gap-4 border-t border-[#F0ECE3] py-6 md:grid-cols-[80px_1fr]">
          <div className="font-serif text-4xl leading-none text-olive">{l}</div>
          <ul className="gap-x-8 sm:columns-2 lg:columns-3">
            {groups.get(l)!.map((x) => (
              <li key={x.name} className="break-inside-avoid">
                <NextLink href={href(x.name)} className="flex items-baseline justify-between gap-3 py-1.5 text-[15px] text-ink hover:text-olive">
                  <span>{x.name}</span>
                  {x.count > 1 && <span className={`text-xs tabular-nums ${muted}`}>{x.count}</span>}
                </NextLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

// One topic: its messages grouped by series, with the topics that most often sit beside it.
function TopicDetail({ topic, episodes }: { topic: string; episodes: TaggedEpisode[] }) {
  const matches = episodes.filter((e) => hasTopic(e, topic));
  const name = matches[0]?.search_tags.find((x) => x.toLowerCase() === topic.toLowerCase()) ?? topic;
  const bySeries = Map.groupBy(matches, seriesName);
  const speakers = [...new Set(matches.map((e) => e.speaker).filter(Boolean))];
  const related = countTopics(matches).filter((x) => x.name.toLowerCase() !== topic.toLowerCase()).slice(0, 20);

  return (
    <>
      <PageHero eyebrow="Topic" title={name}>
        <p className="max-w-xl text-lg leading-relaxed">
          {matches.length
            ? `${plural(matches.length, "message")} in ${plural(bySeries.size, "series", "series")}${speakers.length ? `, from ${speakers.slice(0, 3).join(", ")}${speakers.length > 3 ? " and others" : ""}` : ""}.`
            : "No published messages on this topic yet."}
        </p>
        <NextLink href="/topics" className="mt-6 inline-block text-[11px] font-extrabold uppercase tracking-[.1em] text-olive">← All topics</NextLink>
      </PageHero>

      <div className="mx-auto grid max-w-[1280px] gap-12 px-6 py-14 md:px-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <div className="grid gap-12">
          {[...bySeries].map(([series, list]) => (
            <section key={series}>
              <div className="eyebrow">{plural(list.length, "message")}</div>
              <h2 className="mt-2 mb-3 font-serif text-[28px] leading-tight text-ink"><i>{series}</i></h2>
              <ol>
                {list.map((e) => (
                  <li key={e.id} className="border-b border-[#F0ECE3] last:border-0">
                    <NextLink href={`/watch/${e.id}`} className="group flex items-baseline gap-4 py-3.5">
                      <span className="w-6 shrink-0 text-xs font-extrabold tabular-nums text-olive">{e.episode_number ?? "·"}</span>
                      <span className="flex-1">
                        <span className="block text-base text-ink group-hover:text-olive">{e.episode_title}</span>
                        {e.speaker && <span className={`text-[13px] ${muted}`}>{e.speaker}</span>}
                      </span>
                      {e.duration_ms && <span className={`text-xs tabular-nums ${muted}`}>{Math.round(e.duration_ms / 60000)} min</span>}
                    </NextLink>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        {related.length > 0 && (
          <aside className="self-start rounded border border-[#ECE7DC] p-6 lg:sticky lg:top-6">
            <h2 className="mb-1 font-serif text-[22px] text-ink">Related topics</h2>
            <p className={`mb-4 text-[13px] ${muted}`}>Also tagged on these messages</p>
            <div className="flex flex-wrap gap-1.5">
              {related.map((x) => (
                <NextLink key={x.name} href={href(x.name)} className={chip}>{x.name}</NextLink>
              ))}
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
