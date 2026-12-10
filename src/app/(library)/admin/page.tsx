import NextLink from "next/link";
import { listProductSeries, requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { AutoRefresh } from "./AutoRefresh";
import { publishSeries, syncAndPublishSeries, syncSeries, unpublishSeries } from "./actions";

export const instant = false; // live Iconik and Supabase data on every visit

const button = "text-[11px] font-extrabold uppercase tracking-[.1em] text-olive hover:underline";

export default async function AdminPage() {
  await requireAdmin();
  const [categories, { data: rows }] = await Promise.all([
    listProductSeries(),
    createAdminClient().from("series").select("iconik_collection_id, published, sync_status, sync_error, synced_at, episodes(count)"),
  ]);
  const byId = new Map(rows?.map((r) => [r.iconik_collection_id, r]));

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      {rows?.some((r) => r.sync_status === "syncing") && <AutoRefresh />}
      <div className="eyebrow">Admin</div>
      <h1 className="mt-3 mb-2 font-serif text-4xl text-ink">Publish series</h1>
      <p className="mb-8 max-w-3xl text-[#6B655B]">
        Series from the Iconik Products collection. Sync copies a series into the Library without showing it; check its readiness, then publish.
        Only published series appear on the Series page.
      </p>
      {categories.map((c) => (
        <details key={c.id} className="mb-4 border-b border-line pb-4" open={c.series.some((s) => byId.has(s.id))}>
          <summary className="cursor-pointer font-serif text-2xl text-ink">
            {c.title} <span className="text-base text-[#6B655B]">({c.series.length})</span>
          </summary>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {c.series.map((s) => {
                const row = byId.get(s.id);
                const count = row?.episodes[0]?.count ?? 0;
                const status = !row ? "Not synced"
                  : row.sync_status === "syncing" ? "Syncing…"
                  : row.sync_status === "error" ? `Sync failed: ${row.sync_error}`
                  : row.published ? "Published" : "Synced, hidden";
                return (
                  <tr key={s.id} className="border-t border-line">
                    <td className="py-2 pr-4">
                      {row ? <NextLink href={`/admin/${s.id}`} className="text-ink hover:text-olive">{s.title}</NextLink> : s.title}
                    </td>
                    <td className="py-2 pr-4 text-[#6B655B]">{status}</td>
                    <td className="py-2 pr-4 tabular-nums text-[#6B655B]">{row ? `${count} episodes` : ""}</td>
                    <td className="py-2">
                      <form className="flex justify-end gap-4">
                        <input type="hidden" name="collectionId" value={s.id} />
                        {!row && (
                          <>
                            <button formAction={syncSeries} className={button}>Sync</button>
                            <button formAction={syncAndPublishSeries} className={button}>Sync &amp; publish</button>
                          </>
                        )}
                        {row && row.sync_status !== "syncing" && <button formAction={syncSeries} className={button}>Re-sync</button>}
                        {row?.sync_status === "ok" && count > 0 && !row.published && <button formAction={publishSeries} className={button}>Publish</button>}
                        {row?.published && <button formAction={unpublishSeries} className={button}>Unpublish</button>}
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      ))}
    </div>
  );
}
