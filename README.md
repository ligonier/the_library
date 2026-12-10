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

Magic-link email sign-in, limited to `@ligonier.org` addresses. Every page except `/login` and `/auth/*` requires a session (`src/proxy.ts`).

The domain is checked in three places: the login action, the proxy, and a database trigger in `supabase/migrations/` (the real gate, since the publishable key can call the Auth API directly). One-time Supabase setup:

1. Run `supabase/migrations/20261210000000_restrict_email_domain.sql` in the SQL editor.
2. Authentication → URL Configuration: add `http://localhost:3000/auth/callback` (and the Railway URL later) to Redirect URLs.

## Layout

- `src/app/(library)/` signed-in pages, sharing the header in `src/components/AppHeader.tsx`
- `src/app/login`, `src/app/auth/*` sign-in flow
- `src/lib/supabase/server.ts` Supabase server client
- `src/lib/catalog.ts` static Bible book and topic lists (to be replaced with real data)
