// Sign-in allowlist: comma-separated emails in ALLOWED_EMAILS (server-only env var).
// shortcut: the DB trigger keeps its own list in public.allowed_emails; move the app to read that table if the list grows.
const allowed = new Set(
  (process.env.ALLOWED_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean),
);

export function isAllowedEmail(email: string | null | undefined): boolean {
  return !!email && allowed.has(email.trim().toLowerCase());
}
