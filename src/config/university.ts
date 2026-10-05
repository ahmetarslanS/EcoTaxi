/**
 * Mirrors public.allowed_email_domains in the database. The DB trigger is the source of truth;
 * this copy only gives instant feedback in the sign-up form.
 */
export const ALLOWED_EMAIL_DOMAINS = ['std.ieu.edu.tr', 'ieu.edu.tr'] as const;

export function isUniversityEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1];
  return ALLOWED_EMAIL_DOMAINS.some((d) => d === domain);
}
