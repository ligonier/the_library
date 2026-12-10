# Ligonier Library (internal proof of concept)

@AGENTS.md

Keep this file current: update it in the same commit as any change to the stack, data flow, env vars, scripts or conventions below.

## Ground rules

- **Ask the user before any write to production Supabase** (`supabase db push --remote`, running the sync script, SQL against the linked project). The linked project (`aboooifypzrsxhyjwxih`) is labelled production.
- **Commit locally; the user pushes to GitHub themselves.** Don't push or open PRs unless asked.
- The Calvinism series is **CAL14** (never "AL14").
- Never put env var values in code, commits or chat. Names only.
- Supabase CLI lives at `/opt/homebrew/bin/supabase` (not on the default PATH). The repo is linked.

## Stack

Next.js 16 App Router with Cache Components (`src/proxy.ts`, not middleware; signed-in pages export `instant = false`), HeroUI v3 (no Provider) + Tailwind v4, Supabase (`@supabase/ssr`), Brightcove for playback. Railway hosting later.

Look: cream `#FAF7F2`, olive `#647A1C`, accent `#4F645B`, ink `#100B00`, line `#E9E4DA` (tokens in `src/app/globals.css`); Newsreader serif headings, Nunito Sans body, `.eyebrow` labels. Design spec: Claude design canvas `de1587e2-b1b9-43eb-8f5d-ed91dbce8cf4`.

## Run

```bash
npm install
npm run dev                          # http://localhost:3000
npx tsc --noEmit && npm run lint
node --test scripts/*.test.mjs       # sync mapping tests
npx next typegen                     # after adding a route, if tsc can't find its PageProps
```

Env vars in `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (server only, bypasses RLS), `ALLOWED_EMAILS`, `ICONIK_APP_ID`, `ICONIK_AUTH_TOKEN`, `BRIGHTCOVE_ACCOUNT_ID`, `BRIGHTCOVE_POLICY_KEY`.

## Data flow

Iconik → `scripts/sync-iconik.mjs` (`syncCollection`) → Supabase → pages; video plays from Brightcove.

- **Iconik auth:** the app is an Iconik "Backend service". `ICONIK_APP_ID` / `ICONIK_AUTH_TOKEN` are its client id and secret, traded for a 12-hour bearer token (OAuth client credentials at `/API/auth/v1/oauth/token/`), cached in the module.
- **What syncs:** a series is an Iconik collection; its videos sit in the collection or in format sub-collections (FullResTexted, ForEdovo…), deduped by Brightcove reference id. Per episode: metadata (TeachingTitle, EpisodeNumber, Speaker, EpisodeSearchTags…), the transcript (TRANSCRIPTION segments), and **clips** (Iconik `SUBCLIP` assets whose `original_asset_id` is any copy of the episode, with `time_start/end_milliseconds`). Re-runs replace transcripts and clips and drop removed episodes. Never touches `series.published`.
- **Tables** (`supabase/migrations/`): `series` (`published`, `sync_status`, `sync_error`), `episodes` (`search_tags`, `brightcove_reference_id`), `transcript_segments`, `clips`, `notes` and `user_clips` (private per user: `user_id`, `episode_id`, then `at_ms`/`body` or `title`/`start_ms`/`end_ms`; RLS lets only the author read or write, and the page always reads them through the user's client, never the admin one), `allowed_emails`. RLS: signed-in users read only published series and their episodes, transcripts and clips.
- **Playback:** `src/lib/brightcove.ts` looks up the video by reference id (Playback API, policy key) and plays the best MP4 in a plain `<video>`; its poster is the series artwork.

## Admin, publish and sync

- Admins have `app_metadata.role = "admin"` (`isAdmin` / `requireAdmin` in `src/lib/admin.ts`). `/admin` lists `CATEGORIES`: the four Iconik Products buckets (Teaching Series, National, Regional, Always Ready) and a hand-picked list of series ids under each.
- Sync / Sync & publish / Publish / Unpublish are server actions in `src/app/(library)/admin/actions.ts`; sync runs in `after()` and records status on the series row. `/admin/[collectionId]` is a readiness check.
- A series' category comes from `CATEGORIES` (matched by Iconik collection id), not a DB column. To add a series, add its Iconik id to `CATEGORIES`, then sync and publish it from `/admin`.
- Admins can preview hidden series on `/watch/[id]` (admin client); everywhere else reads through RLS.
- Sign-in is a magic link limited to an allowlist: `ALLOWED_EMAILS` (app) plus `public.allowed_emails` (DB trigger, the real gate).

## Pages

- `/` Discover · `/scripture` · `/topics` (from `episodes.search_tags`: Most taught cards, Bible-book tags, an A–Z index with a search; `?t=` shows a topic's messages grouped by series with related topics) · `/ask` (placeholder)
- `/series` Teaching Series · `/conferences?c=national|always-ready|regional&y=<year>` (year from the collection name)
- `/watch/[id]`: player with a tabbed panel beside it (HeroUI `Tabs`): **Transcript** (clickable, searchable), **Moments** (the episode's Iconik clips with Play and Clip, then the user's own "My clips"), **Discussion** ("My notes": the user's private notes, each pinned to the video time when saved; `addNote` / `deleteNote` in `watch/[id]/actions.ts`), **Details** (speaker, series, message, length from `duration_ms`, release date, product code). Making a clip: shift-click two transcript lines, or Clip on a Moment, opens a "Your clip" bar under the video (HeroUI range `Slider` in whole seconds; handles snap to transcript line starts/ends in the direction they move) with Preview and Save (`saveClip` / `deleteClip` in `watch/[id]/actions.ts`). Below: summary, topics, then "Clips from this message" as thumbnail cards. Playing a clip seeks to the in point and pauses at the out point.
- Shared pieces: `src/components/SeriesShowcase.tsx`, `EpisodePlayer.tsx`, `src/lib/series.ts`, `src/lib/topics.ts`
