export const INSTITUTION_EMAIL_DOMAIN = "g.batstate-u.edu.ph";
export const INSTITUTION_EMAIL_ERROR = `Use a Google account ending in @${INSTITUTION_EMAIL_DOMAIN} or an email/password account ending in @g.com or @test.com.`;

export function isInstitutionEmail(email: string | null | undefined) {
  return typeof email === "string"
    && email.trim().toLowerCase().endsWith(`@${INSTITUTION_EMAIL_DOMAIN}`);
}

export function isEmailPasswordAllowed(email: string | null | undefined) {
  if (typeof email !== "string") return false;
  const normalizedEmail = email.trim().toLowerCase();
  return normalizedEmail.endsWith("@g.com") || normalizedEmail.endsWith("@test.com");
}

export function getSafeRedirectPath(value: string | null | undefined) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  if (value === "/auth" || value.startsWith("/auth/") || value.startsWith("/auth?")) return "/";
  return value;
}
