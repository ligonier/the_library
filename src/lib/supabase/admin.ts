import { createClient } from "@supabase/supabase-js";

// Server-only: bypasses row-level security. Use only after requireAdmin().
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
}
