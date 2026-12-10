"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { syncCollection } from "../../../../scripts/sync-iconik.mjs";
import { findSeries, requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

// Copies the series from Iconik into Supabase after the response, so a long series doesn't hold the page.
// With publish, the series goes live once the copy succeeds.
export const syncSeries = async (formData: FormData) => startSync(formData, false);
export const syncAndPublishSeries = async (formData: FormData) => startSync(formData, true);

async function startSync(formData: FormData, publish: boolean) {
  await requireAdmin();
  const id = String(formData.get("collectionId"));
  const { title } = findSeries(id);
  const db = createAdminClient();

  const { error } = await db
    .from("series")
    .upsert({ iconik_collection_id: id, collection_name: title, sync_status: "syncing", sync_error: null }, { onConflict: "iconik_collection_id" });
  if (error) throw error;

  // shortcut: after() runs in this server process and is lost if it restarts mid-sync (the row stays "syncing"; press Re-sync). Move to a job queue if syncs get long.
  after(async () => {
    try {
      await syncCollection(db, id, title);
      await db.from("series").update({ sync_status: "ok", ...(publish && { published: true }) }).eq("iconik_collection_id", id);
    } catch (e) {
      // Supabase errors are plain objects with a message, not Error instances.
      await db.from("series").update({ sync_status: "error", sync_error: (e as { message?: string })?.message ?? String(e) }).eq("iconik_collection_id", id);
    }
  });
  refresh();
}

async function setPublished(formData: FormData, published: boolean) {
  await requireAdmin();
  const { error } = await createAdminClient().from("series").update({ published }).eq("iconik_collection_id", String(formData.get("collectionId")));
  if (error) throw error;
  refresh();
}

export const publishSeries = async (formData: FormData) => setPublished(formData, true);
export const unpublishSeries = async (formData: FormData) => setPublished(formData, false);
