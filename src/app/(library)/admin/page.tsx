import { Card } from "@heroui/react";
import NextLink from "next/link";
import { CATEGORIES, requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { AutoRefresh } from "./AutoRefresh";
import { publishSeries, syncAndPublishSeries, syncSeries, unpublishSeries } from "./actions";

export const instant = false; // live Supabase data on every visit

const primary = "rounded-full bg-olive px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[.1em] text-white hover:opacity-90";
const secondary = "rounded-full border border-line bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[.1em] text-ink hover:border-olive hover:text-olive";

const STATUS = {
  new: { label: "Not synced", className: "bg-[#EFECE6] text-[#6B655B]" },
  syncing: { label: "Syncing…", className: "bg-[#FBF0D9] text-[#8A6110]" },
  error: { label: "Sync failed", className: "bg-[#F6E1DB] text-[#A4442B]" },
  hidden: { label: "Hidden", className: "bg-white text-[#6B655B] ring-1 ring-line" },
  published: { label: "Published", className: "bg-olive text-white" },
};

export default async function AdminPage() {
  await requireAdmin();
  const { data: rows } = await createAdminClient()
    .from("series")
    .select("iconik_collection_id, series_title, published, sync_status, sync_error, synced_at, episodes(summary, brightcove_reference_id, transcript_segments(count))")
    .in("iconik_collection_id", CATEGORIES.flatMap((c) => c.series.map((s) => s.id)));
  const byId = new Map(rows?.map((r) => [r.iconik_collection_id, r]));

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      {rows?.some((r) => r.sync_status === "syncing") && <AutoRefresh />}
      <div className="eyebrow">Admin</div>
      <h1 className="mt-3 mb-3 font-serif text-4xl text-ink">Publish series</h1>
      <p className="mb-10 max-w-2xl leading-relaxed text-[#6B655B]">
        Sync copies a series from Iconik into the Library and keeps it hidden. Open it to check that every episode is ready, then publish it to the Series page.
      </p>

      <div className="grid gap-12">
        {CATEGORIES.map((c) => (
          <section key={c.id}>
            <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-2">
              <h2 className="font-serif text-2xl text-ink">{c.title}</h2>
              <span className="text-sm text-[#6B655B]">{c.series.length ? `${c.series.length} series` : ""}</span>
            </div>
            {!c.series.length && (
              <p className="rounded-xl border border-dashed border-line px-6 py-8 text-center text-sm text-[#6B655B]">No series selected yet.</p>
            )}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {c.series.map((s) => {
                const row = byId.get(s.id);
                const status = STATUS[!row ? "new" : row.sync_status === "syncing" ? "syncing" : row.sync_status === "error" ? "error" : row.published ? "published" : "hidden"];
                const episodes = row?.episodes ?? [];
                const needsWork = episodes.filter((e) => !e.summary || !e.brightcove_reference_id || !e.transcript_segments[0]?.count).length;
                const synced = row?.sync_status === "ok";
                return (
                  <Card key={s.id} variant="secondary" className="flex h-full flex-col bg-cream">
                    <Card.Header className="flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="eyebrow">{row?.series_title ? s.title : c.title}</div>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${status.className}`}>{status.label}</span>
                      </div>
                      <Card.Title className="mt-1 font-serif text-xl text-ink">
                        {row ? <NextLink href={`/admin/${s.id}`} className="hover:text-olive">{row.series_title ?? s.title}</NextLink> : s.title}
                      </Card.Title>
                      <p className="mt-2 text-sm text-[#6B655B]">
                        {!row && "Not in the Library yet."}
                        {row?.sync_status === "syncing" && "Copying episodes and transcripts from Iconik…"}
                        {row?.sync_status === "error" && row.sync_error}
                        {synced && `${episodes.length} episodes · `}
                        {synced && (needsWork ? <span className="text-[#A4442B]">{needsWork} need attention</span> : "all ready")}
                      </p>
                    </Card.Header>
                    <form className="mt-4 flex flex-wrap gap-2">
                      <input type="hidden" name="collectionId" value={s.id} />
                      {!row && (
                        <>
                          <button formAction={syncSeries} className={primary}>Sync</button>
                          <button formAction={syncAndPublishSeries} className={secondary}>Sync &amp; publish</button>
                        </>
                      )}
                      {synced && episodes.length > 0 && !row.published && <button formAction={publishSeries} className={primary}>Publish</button>}
                      {row?.published && <button formAction={unpublishSeries} className={secondary}>Unpublish</button>}
                      {row && row.sync_status !== "syncing" && <button formAction={syncSeries} className={secondary}>Re-sync</button>}
                      <a href={`https://app.iconik.io/collection/${s.id}`} target="_blank" rel="noreferrer" className="ml-auto self-center text-[11px] font-extrabold uppercase tracking-[.1em] text-olive hover:underline">Iconik ↗</a>
                      {row && <NextLink href={`/admin/${s.id}`} className="self-center text-[11px] font-extrabold uppercase tracking-[.1em] text-olive hover:underline">Check readiness →</NextLink>}
                    </form>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
