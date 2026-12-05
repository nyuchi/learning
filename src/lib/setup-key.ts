/**
 * The setup key (issue 147): who may run EmDash's setup wizard, which makes
 * its first user the site's admin. See src/middleware.ts.
 */

/** True only when a key is set and the one offered is the same. */
export function setupAllowed(
  key: string | undefined,
  offered: string | undefined,
): boolean {
  if (!key || key.length < 24 || !offered) return false;
  if (key.length !== offered.length) return false;
  /* compare every character, so the time taken does not say how many match */
  let different = 0;
  for (let i = 0; i < key.length; i++)
    different |= key.charCodeAt(i) ^ offered.charCodeAt(i);
  return different === 0;
}

/** The cookie that carries the key through the wizard: this site's admin only, an hour. */
export function setupKeyCookie(key: string): string {
  return `setup_key=${encodeURIComponent(key)}; Path=/_emdash; Max-Age=3600; HttpOnly; Secure; SameSite=Strict`;
}
