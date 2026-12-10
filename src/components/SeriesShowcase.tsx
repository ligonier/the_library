import NextLink from "next/link";
import type { PublishedSeries } from "@/lib/series";

const minutes = (ms: number) => Math.round(ms / 60000);
function runtime(ms: number) {
  const m = minutes(ms);
  return m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`;
}

// One published series laid out as a feature: artwork, the facts, a way in, and every lesson.
export function SeriesShowcase({ series, unit }: { series: PublishedSeries; unit: "lesson" | "message" }) {
  const title = series.series_title ?? series.collection_name;
  const episodes = series.episodes;
  const speakers = [...new Set(episodes.map((e) => e.speaker).filter(Boolean))];
  const total = episodes.reduce((sum, e) => sum + (e.duration_ms ?? 0), 0);
  const first = episodes[0];

  return (
    <article className="grid gap-8 border-t border-line pt-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
      <NextLink
        href={first ? `/watch/${first.id}` : "#"}
        className="group relative block aspect-video overflow-hidden rounded bg-[#16130E] shadow-[0_10px_40px_rgba(16,11,0,.08)]"
      >
        {series.poster ? (
          // eslint-disable-next-line @next/next/no-img-element -- Brightcove's CDN serves posters already sized
          <img src={series.poster} alt="" className="size-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <span className="flex size-full items-center justify-center p-8 text-center font-serif text-3xl italic text-[#EDE8DE]">{title}</span>
        )}
        <span className="absolute inset-0 bg-gradient-to-b from-transparent from-50% to-black/60" />
        {first && (
          <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-2 pr-4 text-[11px] font-extrabold uppercase tracking-[.1em] text-ink">
            <span className="flex size-7 items-center justify-center rounded-full bg-accent">
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>
            </span>
            Start watching
          </span>
        )}
      </NextLink>

      <div className="min-w-0">
        <div className="eyebrow">
          {[unit === "message" ? series.collection_name : null, `${episodes.length} ${unit}${episodes.length === 1 ? "" : "s"}`, total ? runtime(total) : null].filter(Boolean).join(" · ")}
        </div>
        <h2 className="mt-3 font-serif text-4xl leading-tight text-ink">{title}</h2>
        {speakers.length > 0 && <p className="mt-2 text-[15px] text-[#6B655B]">{speakers.join(", ")}</p>}
        {series.description && <p className="mt-4 max-w-2xl leading-relaxed">{series.description}</p>}

        <details className="group mt-6 max-w-2xl" open={episodes.length <= 6}>
          <summary className="flex cursor-pointer list-none items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.1em] text-olive">
            <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true" className="transition group-open:rotate-90"><path d="M8 4l10 8-10 8z" fill="currentColor" /></svg>
            All {unit}s
          </summary>
          <ol className="mt-3">
            {episodes.map((e) => (
              <li key={e.id} className="border-b border-[#F0ECE3] last:border-0">
                <NextLink href={`/watch/${e.id}`} className="flex items-baseline gap-4 py-3 hover:text-olive">
                  <span className="w-6 shrink-0 text-xs font-extrabold tabular-nums text-olive">{e.episode_number ?? "·"}</span>
                  <span className="flex-1 text-[15px] text-ink">{e.episode_title}</span>
                  {e.duration_ms && <span className="text-xs tabular-nums text-[#6B655B]">{minutes(e.duration_ms)} min</span>}
                </NextLink>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </article>
  );
}

// The cream band every library page opens with.
export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="bg-cream px-6 pb-14 pt-14 md:px-10">
      <div className="mx-auto max-w-[1280px]">
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="mt-4 mb-5 font-serif text-5xl leading-tight text-ink md:text-6xl">{title}</h1>
        {children}
      </div>
    </section>
  );
}
