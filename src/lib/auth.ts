export const ALLOWED_EMAIL_DOMAIN = "ligonier.org";

export function isAllowedEmail(email: string | null | undefined): boolean {
  return !!email && email.trim().toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);
}
