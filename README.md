# Ligonier Library (internal proof of concept)

Next.js 16 (App Router) + HeroUI v3 + Supabase. Spec: the prototype design and the "Ligonier Library MVP Discussion Document" in Confluence.

This first stage is the foundation and the **Discover** shell: Discover home, Browse by Scripture, Topics, and Ask (agentic search, placeholder). Watch & Clip and Sharing come later.

## Run locally

```bash
npm install
cp .env.example .env.local   # then paste the Supabase publishable key
npm run dev                   # http://localhost:3000
```

## Sign-in

Magic-link email sign-in, limited to an allowlist of emails (`ALLOWED_EMAILS` in `.env.local`). Every page except `/login` and `/auth/*` requires a session (`src/proxy.ts`).

The allowlist is checked in three places: the login action, the proxy, and a database trigger in `supabase/migrations/` (the real gate, since the publishable key can call the Auth API directly). One-time Supabase setup:

1. Apply `supabase/migrations/` (`supabase db push --remote`). To add a tester: add them to `ALLOWED_EMAILS` and `insert into public.allowed_emails (email) values ('name@example.com');`
2. Authentication → URL Configuration: add `http://localhost:3000/auth/callback` (and the Railway URL later) to Redirect URLs.

## Videos

Iconik is the source of truth for series and episode metadata and transcripts; the app reads a copy in Supabase. Video plays from Brightcove, looked up by each episode's Brightcove reference id (Mux later).

1. Apply `supabase/migrations/` (adds `series`, `episodes`, `transcript_segments`).
2. In `.env.local` set `SUPABASE_SECRET_KEY`, `ICONIK_APP_ID`, `ICONIK_AUTH_TOKEN`, `BRIGHTCOVE_ACCOUNT_ID` and `BRIGHTCOVE_POLICY_KEY` (see `.env.example`).
3. Sync one or more Iconik collections, e.g. CAL14 Calvinism:
   `node --env-file=.env.local scripts/sync-iconik.mjs 2d9962e6-e4f4-11f1-bea4-daa704e2c5a4`
   Re-run any time; rows are keyed on Iconik ids. Tests: `node --test scripts/*.test.mjs`.

Pages: `/series` lists series and episodes, `/watch/<episode id>` plays one with its clickable transcript.

## Layout

- `src/app/(library)/` signed-in pages, sharing the header in `src/components/AppHeader.tsx`
- `src/app/login`, `src/app/auth/*` sign-in flow
- `src/lib/supabase/server.ts` Supabase server client
- `src/lib/catalog.ts` static Bible book and topic lists (to be replaced with real data)
