import NextLink from "next/link";
import { Card } from "@heroui/react";
import { countTopics, getTaggedEpisodes } from "@/lib/topics";

const PASSAGES = [
  { ref: "Isaiah 6", title: "The holiness of God" },
  { ref: "Romans 8", title: "No condemnation" },
  { ref: "John 3", title: "You must be born again" },
  { ref: "Ephesians 2", title: "By grace through faith" },
];

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function DiscoverPage() {
  const topics = countTopics(await getTaggedEpisodes()).slice(0, 12);
  return (
    <>
      <section className="bg-cream px-6 pb-16 pt-14 md:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className="eyebrow">The Ligonier teaching library</div>
          <h1 className="mt-4 mb-5 font-serif text-5xl leading-tight text-ink md:text-6xl">
            Clip the moment.<br />Keep the context.
          </h1>
          <p className="mb-8 max-w-xl text-lg leading-relaxed">
            Search Ligonier teaching by passage, topic, and every word spoken. Every clip leads back to the whole message.
          </p>
          <form action="/ask" className="flex h-14 max-w-xl items-center gap-2 rounded-full border border-line bg-white pl-6 pr-2 shadow-sm">
            <input
              name="q"
              aria-label="Search by passage, topic, or phrase"
              placeholder="Try Isaiah 6, justification, or “what is holiness?”"
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
            <button type="submit" className="h-10 rounded-full bg-accent px-5 text-[11.5px] font-extrabold uppercase tracking-[.1em] text-white">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="px-6 pt-14 md:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-3xl text-ink">Start with a passage</h2>
            <NextLink href="/scripture" className="text-[11px] font-extrabold uppercase tracking-[.1em] text-olive">Browse all 66 books →</NextLink>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
            {PASSAGES.map((p) => (
              <NextLink key={p.ref} href={`/scripture?book=${encodeURIComponent(p.ref.split(" ")[0])}`}>
                <Card variant="secondary" className="h-full bg-cream">
                  <Card.Header>
                    <div className="eyebrow">{p.ref}</div>
                    <Card.Title className="font-serif text-xl text-ink">{p.title}</Card.Title>
                  </Card.Header>
                </Card>
              </NextLink>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-14 md:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-3xl text-ink">Explore by topic</h2>
            <NextLink href="/topics" className="text-[11px] font-extrabold uppercase tracking-[.1em] text-olive">All topics →</NextLink>
          </div>
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <NextLink key={t.name} href={`/topics?t=${encodeURIComponent(t.name)}`} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-olive">
                {t.name}
              </NextLink>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
