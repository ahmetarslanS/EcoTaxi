/** Exact domain match (no subdomain tricks): "a@x.ieu.edu.tr" does not match "ieu.edu.tr". */
export function matchesDomain(email: string, domains: readonly string[]): boolean {
  const domain = email.trim().toLowerCase().split('@')[1];
  return !!domain && domains.includes(domain);
}
