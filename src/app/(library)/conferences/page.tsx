import NextLink from "next/link";
import { PageHero, SeriesShowcase } from "@/components/SeriesShowcase";
import { getPublishedSeries } from "@/lib/series";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

const KINDS = [
  { slug: "national", title: "National", blurb: "Messages and panels from Ligonier’s National Conference, year by year." },
  { slug: "always-ready", title: "Always Ready", blurb: "Messages from Ligonier’s Always Ready conferences." },
  { slug: "regional", title: "Regional", blurb: "Messages from Ligonier’s regional conferences." },
];

export default async function ConferencesPage({ searchParams }: PageProps<"/conferences">) {
  const { c, y } = await searchParams;
  const kind = KINDS.find((k) => k.slug === c) ?? KINDS[0];
  const all = await getPublishedSeries(kind.title);
  // A conference's year is the four digits in its collection name (e.g. "2025").
  const yearOf = (s: { collection_name: string }) => s.collection_name.match(/\b(19|20)\d{2}\b/)?.[0];
  const years = [...new Set(all.map(yearOf).filter((x) => x !== undefined))].sort().reverse();
  const year = typeof y === "string" && years.includes(y) ? y : null;
  const series = year ? all.filter((s) => yearOf(s) === year) : all;
  const pill = "rounded-full border border-line px-4 py-1.5 text-sm hover:border-olive aria-[current=page]:border-olive aria-[current=page]:bg-olive aria-[current=page]:text-white";

  return (
    <>
      <PageHero eyebrow="Conferences" title="Messages from the main stage.">
        <nav aria-label="Conference type" className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-white p-1">
          {KINDS.map((k) => (
            <NextLink
              key={k.slug}
              href={`/conferences?c=${k.slug}`}
              aria-current={k === kind ? "page" : undefined}
              className="rounded-full px-5 py-2.5 text-[11.5px] font-extrabold uppercase tracking-[.1em] text-[#333] hover:text-olive aria-[current=page]:bg-accent aria-[current=page]:text-white"
            >
              {k.title}
            </NextLink>
          ))}
        </nav>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">{kind.blurb}</p>
      </PageHero>
      <div className="mx-auto grid max-w-[1280px] gap-14 px-6 py-14 md:px-10">
        {years.length > 0 && (
          <nav aria-label="Year" className="-mb-4 flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-2 text-[#6B655B]">Year</span>
            <NextLink href={`/conferences?c=${kind.slug}`} aria-current={!year ? "page" : undefined} className={pill}>All years</NextLink>
            {years.map((yr) => (
              <NextLink key={yr} href={`/conferences?c=${kind.slug}&y=${yr}`} aria-current={yr === year ? "page" : undefined} className={pill}>{yr}</NextLink>
            ))}
          </nav>
        )}
        {series.length ? (
          series.map((s) => <SeriesShowcase key={s.id} series={s} unit="message" />)
        ) : (
          <div className="rounded border border-dashed border-line px-8 py-16 text-center">
            <div className="font-serif text-3xl text-ink">No {kind.title} conferences yet</div>
            <p className="mx-auto mt-3 max-w-md text-[#6B655B]">They’ll appear here as soon as they are published. In the meantime, browse the other conferences or the teaching series.</p>
            <NextLink href="/series" className="mt-6 inline-block text-[11px] font-extrabold uppercase tracking-[.1em] text-olive">Browse teaching series →</NextLink>
          </div>
        )}
      </div>
    </>
  );
}
