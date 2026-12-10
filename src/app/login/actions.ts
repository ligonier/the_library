"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail } from "@/lib/auth";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = String(formData.get("next") ?? "/");

  if (!isAllowedEmail(email)) {
    return { status: "error", message: `Use your @${ALLOWED_EMAIL_DOMAIN} email address.` };
  }

  const origin = (await headers()).get("origin") ?? "http://localhost:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });

  if (error) return { status: "error", message: error.message };
  return { status: "sent", message: `Check ${email} for a sign-in link.` };
}
