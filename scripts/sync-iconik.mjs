// Copies Iconik collections (series) and their video assets (episodes + transcripts) into Supabase.
// Usage: node --env-file=.env.local scripts/sync-iconik.mjs <iconik-collection-id> [...more ids]
// The admin page (/admin) runs the same syncCollection. Safe to re-run: rows are keyed on Iconik ids,
// each episode's transcript is replaced, and episodes no longer in the collection are removed.
// Never touches series.published: publishing is the admin's call.
import { createClient } from "@supabase/supabase-js";

const ICONIK = "https://app.iconik.io/API";

// Iconik search results return every metadata value as an array.
export const first = (v) => (Array.isArray(v) ? v[0] : v) ?? null;
const date = (v) => (first(v) ? String(first(v)).slice(0, 10) : null);

// "Episode Search Tags" is a list field, but a value may also hold a comma-separated list.
// A value may hold several tags split by commas, but a piece starting "and"/"or" means the commas belong to one tag ("Prophet, Priest, and King").
const splitTag = (t) => (t.split(",").some((x) => /^\s*(and|or)\s/i.test(x)) ? [t] : t.split(","));
export const tags = (v) => [...new Set((v ?? []).flatMap((t) => splitTag(String(t))).map((t) => t.trim()).filter(Boolean))];

export function toSeries(collection) {
  const m = collection.metadata ?? {};
  return {
    iconik_collection_id: collection.id,
    collection_name: collection.title,
    description: first(m.Description),
  };
}

export function toEpisode(asset, seriesId) {
  const m = asset.metadata ?? {};
  return {
    series_id: seriesId,
    iconik_asset_id: asset.id,
    episode_title: first(m.TeachingTitle) ?? asset.title,
    episode_number: first(m.EpisodeNumber) == null ? null : Number(first(m.EpisodeNumber)),
    product_code: first(m.Product_Code),
    speaker: first(m.Speaker),
    release_date: date(m.ReleaseDate),
    summary: first(m.TranscriptionSummary),
    topics: (m.TranscriptionTopics ?? []).map(String),
    search_tags: tags(m.EpisodeSearchTags),
    duration_ms: asset.duration_milliseconds ?? null,
    brightcove_reference_id: first(m.BrightCoveReferenceID),
    synced_at: new Date().toISOString(),
  };
}

// Keeps one transcription (the first seen) so a second language never interleaves.
export function toSegments(segments, episodeId) {
  const transcriptionId = segments[0]?.transcription_id;
  return segments
    .filter((s) => s.transcription_id === transcriptionId && s.segment_text)
    .sort((a, b) => a.time_start_milliseconds - b.time_start_milliseconds)
    .map((s) => ({
      episode_id: episodeId,
      start_ms: s.time_start_milliseconds,
      end_ms: s.time_end_milliseconds,
      text: s.segment_text.replace(/\s+/g, " ").trim(),
    }));
}

// A SUBCLIP asset marks an in and out point on its original video. Its title repeats the product code ("CAL14 – ...").
export function toClip(asset, episodeId) {
  return {
    episode_id: episodeId,
    iconik_asset_id: asset.id,
    title: asset.title.replace(/^[A-Z]{2,}\d+\s*[–-]\s*/, ""),
    start_ms: asset.time_start_milliseconds,
    end_ms: asset.time_end_milliseconds,
    synced_at: new Date().toISOString(),
  };
}

// Format sub-collections hold copies of the same episode. Keep one asset per Brightcove reference id,
// preferring a copy filed directly in the series collection, then one with a transcript summary.
export function pickEpisodes(assets, collectionId) {
  const rank = (a) => (a.in_collections?.includes(collectionId) ? 0 : 2) + (first(a.metadata?.TranscriptionSummary) ? 0 : 1);
  const byKey = new Map();
  for (const a of [...assets].sort((x, y) => rank(x) - rank(y))) {
    const key = first(a.metadata?.BrightCoveReferenceID) ?? a.id;
    if (!byKey.has(key)) byKey.set(key, a);
  }
  return [...byKey.values()];
}

// The Iconik app is a "Backend service": trade its client id and secret for a 12-hour access token (OAuth client credentials).
// The token is kept until a minute before it expires, because the app server reuses this module across requests.
let token = { value: null, expiresAt: 0 };
async function getAccessToken() {
  if (token.value && Date.now() < token.expiresAt) return token.value;
  const res = await fetch(`${ICONIK}/auth/v1/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.ICONIK_APP_ID,
      client_secret: process.env.ICONIK_AUTH_TOKEN,
    }),
  });
  if (!res.ok) throw new Error(`Iconik token: ${res.status} ${await res.text()}`);
  const { access_token, expires_in = 3600 } = await res.json();
  token = { value: access_token, expiresAt: Date.now() + (expires_in - 60) * 1000 };
  return access_token;
}

export async function iconik(path, body) {
  const accessToken = await getAccessToken();
  const res = await fetch(`${ICONIK}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Iconik ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function allPages(fetchPage) {
  const out = [];
  for (let page = 1; ; page++) {
    const { objects = [], pages = 1 } = await fetchPage(page);
    out.push(...objects);
    if (page >= pages) return out;
  }
}

// name overrides the Iconik title, for a series picked by a format folder such as "FullResTexted".
export async function syncCollection(db, collectionId, name) {
  const [collection] = (await iconik("/search/v1/search/", { doc_types: ["collections"], query: `id:${collectionId}` })).objects;
  if (!collection) throw new Error(`Collection ${collectionId} not found in Iconik`);

  // Videos may sit in the series collection itself or in format sub-collections (FullResTexted, ForEdovo, ...).
  const videosIn = (field) =>
    allPages((page) =>
      iconik(`/search/v1/search/?per_page=100&page=${page}`, {
        doc_types: ["assets"],
        filter: { operator: "AND", terms: [{ name: field, value: collectionId }, { name: "media_type", value: "video" }] },
      }),
    );
  const found = [...(await videosIn("in_collections")), ...(await videosIn("ancestor_collections"))].filter((a) => a.type !== "SUBCLIP");
  const assets = pickEpisodes(found, collectionId);
  const refOf = (a) => first(a.metadata?.BrightCoveReferenceID) ?? a.id;

  // The collection has no Series Title of its own; every episode carries it.
  const series = { ...toSeries(collection), ...(name && { collection_name: name }), series_title: first(assets[0]?.metadata?.SeriesTitle), synced_at: new Date().toISOString() };
  const { data: seriesRow, error } = await db.from("series").upsert(series, { onConflict: "iconik_collection_id" }).select("id").single();
  if (error) throw error;

  for (const asset of assets) {
    const { data: ep, error: epErr } = await db.from("episodes").upsert(toEpisode(asset, seriesRow.id), { onConflict: "iconik_asset_id" }).select("id").single();
    if (epErr) throw epErr;

    const raw = await allPages((page) => iconik(`/assets/v1/assets/${asset.id}/segments/?segment_type=TRANSCRIPTION&per_page=100&page=${page}`));
    const segments = toSegments(raw, ep.id);
    await db.from("transcript_segments").delete().eq("episode_id", ep.id);
    if (segments.length) {
      const { error: segErr } = await db.from("transcript_segments").insert(segments);
      if (segErr) throw segErr;
    }

    // Subclips may be cut from any copy of the episode, so look under every copy with the same Brightcove video.
    const copies = [...new Set(found.filter((a) => refOf(a) === refOf(asset)).map((a) => a.id))];
    const subclips = await allPages((page) =>
      iconik(`/search/v1/search/?per_page=100&page=${page}`, {
        doc_types: ["assets"],
        include_fields: ["id", "title", "type", "time_start_milliseconds", "time_end_milliseconds"],
        filter: { operator: "AND", terms: [{ name: "original_asset_id", value_in: copies }, { name: "type", value: "SUBCLIP" }, { name: "status", value: "ACTIVE" }] },
      }),
    );
    const clips = subclips.filter((c) => c.time_end_milliseconds > c.time_start_milliseconds).map((c) => toClip(c, ep.id));
    await db.from("clips").delete().eq("episode_id", ep.id);
    if (clips.length) {
      const { error: clipErr } = await db.from("clips").insert(clips);
      if (clipErr) throw clipErr;
    }
    console.log(`  ${asset.title}: ${segments.length} transcript lines, ${clips.length} clips`);
  }

  const keep = assets.map((a) => a.id);
  let stale = db.from("episodes").delete().eq("series_id", seriesRow.id);
  if (keep.length) stale = stale.not("iconik_asset_id", "in", `(${keep.join(",")})`);
  const { error: staleErr } = await stale;
  if (staleErr) throw staleErr;
  console.log(`${collection.title}: ${assets.length} episodes`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ids = process.argv.slice(2);
  const missing = ["ICONIK_APP_ID", "ICONIK_AUTH_TOKEN", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"].filter((k) => !process.env[k]);
  if (!ids.length || missing.length) {
    console.error(missing.length ? `Missing in .env.local: ${missing.join(", ")}` : "Usage: node --env-file=.env.local scripts/sync-iconik.mjs <collection-id> [...]");
    process.exit(1);
  }
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  for (const id of ids) await syncCollection(db, id);
}
