import NextLink from "next/link";
import { TOPICS } from "@/lib/catalog";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function TopicsPage({ searchParams }: PageProps<"/topics">) {
  const { t } = await searchParams;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      <div className="eyebrow">Explore by topic</div>
      <h1 className="mt-3 mb-8 font-serif text-4xl text-ink">{t ? String(t) : "Topics"}</h1>
      {t ? (
        <p className="text-[#6B655B]">Messages on this topic will appear here once the first videos are loaded.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {Object.entries(TOPICS).map(([group, items]) => (
            <section key={group} className="rounded border border-line p-5">
              <h2 className="mb-3 font-serif text-xl text-ink">{group}</h2>
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <NextLink key={item} href={`/topics?t=${encodeURIComponent(item)}`} className="rounded-full border border-line px-3 py-1 text-sm hover:border-olive">
                    {item}
                  </NextLink>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
